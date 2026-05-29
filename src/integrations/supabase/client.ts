// PHP-API-backed shim that mimics the small subset of the supabase-js surface
// our app actually uses. NOT a full PostgREST emulator — only what the codebase needs.
//
// Routing rules:
//  - `.from(table).select(...)` → GET /api/admin/{table} (auth required for non-public
//      tables) OR /api/public/list/{table} for public-readable resources.
//  - `.from(table).insert(...)` → POST /api/admin/{table}, or one of the public form
//      endpoints for contact_submissions / registrations / team_applications.
//  - `.from(table).update(patch).eq("id", id)` → PATCH /api/admin/{table}/{id}.
//  - `.from(table).delete().eq("id", id)` → DELETE /api/admin/{table}/{id}.
//  - `.from(table).upsert(obj)` → POST or PATCH depending on whether obj.id is set.
//      site_content upsert uses POST with key/value.
//  - `.auth.*` → /api/auth/*  (cookie-based; no localStorage session).
//  - `.functions.invoke(...)` → mapped per function name.

import { api, ApiError } from "@/lib/api";

const PUBLIC_TABLES = new Set([
  "about_pillars",
  "administration_members",
  "team_members",
  "events",
  "faq_items",
  "roadmap_phases",
  "gallery_items",
  "announcements",
  "resources",
]);

type Result<T> = { data: T | null; error: { message: string; status?: number } | null; count?: number | null };

function ok<T>(data: T, count: number | null = null): Result<T> {
  return { data, error: null, count };
}
function err(e: unknown): Result<any> {
  const ae = e as ApiError;
  return { data: null, error: { message: ae?.message || String(e), status: ae?.status } };
}

// ─── Auth listener registry (cookie-based; emits on login/logout/refresh) ───
type AuthEvent = "SIGNED_IN" | "SIGNED_OUT" | "INITIAL_SESSION";
type Listener = (event: AuthEvent, session: any) => void;
const listeners = new Set<Listener>();
function emit(event: AuthEvent, session: any) { listeners.forEach((l) => l(event, session)); }

async function fetchMe(): Promise<any | null> {
  try {
    const r = await api<{ user: any; roles?: any[] }>("/auth/me");
    return r.user ? { user: r.user, roles: r.roles ?? [] } : null;
  } catch {
    return null;
  }
}

// ─── Query / Filter builder ────────────────────────────────────────────────
class FilterBuilder<T = any> implements PromiseLike<Result<T>> {
  protected table: string;
  protected op: "select" | "update" | "delete";
  protected payload?: any;
  protected selectCols = "*";
  protected wantCount = false;
  protected headOnly = false;
  protected filters: Array<[string, string, any]> = [];
  protected orderBy?: { col: string; ascending: boolean };
  protected limitVal?: number;
  protected singleMode: "none" | "single" | "maybe" = "none";

  constructor(table: string, op: "select" | "update" | "delete", payload?: any) {
    this.table = table; this.op = op; this.payload = payload;
  }
  eq(col: string, val: any)   { this.filters.push([col, "eq", val]); return this; }
  neq(col: string, val: any)  { this.filters.push([col, "neq", val]); return this; }
  in(col: string, vals: any[]){ this.filters.push([col, "in", vals]); return this; }
  order(col: string, opts: { ascending?: boolean } = {}) { this.orderBy = { col, ascending: opts.ascending !== false }; return this; }
  limit(n: number) { this.limitVal = n; return this; }
  single()      { this.singleMode = "single"; return this; }
  maybeSingle() { this.singleMode = "maybe"; return this; }
  select(cols = "*", opts: { count?: string; head?: boolean } = {}) {
    this.selectCols = cols;
    if (opts.count) this.wantCount = true;
    if (opts.head)  this.headOnly = true;
    return this;
  }

  private async exec(): Promise<Result<any>> {
    try {
      if (this.op === "update") {
        const idF = this.filters.find((f) => f[0] === "id" && f[1] === "eq");
        if (!idF) throw new Error("update requires .eq('id', ...)");
        await api(`/admin/${this.table}/${encodeURIComponent(idF[2])}`, { method: "PATCH", json: this.payload });
        return ok(null);
      }
      if (this.op === "delete") {
        const idF = this.filters.find((f) => f[0] === "id" && f[1] === "eq");
        if (!idF) throw new Error("delete requires .eq('id', ...)");
        await api(`/admin/${this.table}/${encodeURIComponent(idF[2])}`, { method: "DELETE" });
        return ok(null);
      }
      // SELECT — try /admin first (returns all rows incl. unpublished); fall back to /public/list
      let rows: any[] = [];
      try {
        const r = await api<{ rows: any[] }>(`/admin/${this.table}`);
        rows = r.rows ?? [];
      } catch (e) {
        const status = (e as ApiError)?.status;
        if ((status === 401 || status === 403 || status === 404) && PUBLIC_TABLES.has(this.table)) {
          rows = await api<any[]>(`/public/list/${this.table}`);
        } else {
          throw e;
        }
      }
      // client-side filtering
      for (const [col, fop, val] of this.filters) {
        if (fop === "eq")  rows = rows.filter((r) => r[col] === val);
        if (fop === "neq") rows = rows.filter((r) => r[col] !== val);
        if (fop === "in")  rows = rows.filter((r) => (val as any[]).includes(r[col]));
      }
      // client-side ordering
      if (this.orderBy) {
        const { col, ascending } = this.orderBy;
        rows = [...rows].sort((a, b) => {
          const av = a[col]; const bv = b[col];
          if (av == null && bv == null) return 0;
          if (av == null) return ascending ? -1 : 1;
          if (bv == null) return ascending ? 1 : -1;
          if (av < bv) return ascending ? -1 : 1;
          if (av > bv) return ascending ? 1 : -1;
          return 0;
        });
      }
      if (this.limitVal != null) rows = rows.slice(0, this.limitVal);

      const count = this.wantCount ? rows.length : null;
      if (this.headOnly) return { data: null, error: null, count };
      if (this.singleMode !== "none") {
        if (rows.length === 0) {
          if (this.singleMode === "maybe") return ok(null, count);
          return err(new ApiError(404, "No rows"));
        }
        return ok(rows[0], count);
      }
      return ok(rows, count);
    } catch (e) {
      return err(e);
    }
  }

  then<TR1 = Result<any>, TR2 = never>(
    onfulfilled?: ((value: Result<any>) => TR1 | PromiseLike<TR1>) | null,
    onrejected?: ((reason: any) => TR2 | PromiseLike<TR2>) | null
  ): PromiseLike<TR1 | TR2> {
    return this.exec().then(onfulfilled as any, onrejected as any);
  }
}

class TableBuilder {
  constructor(private table: string) {}

  select(cols = "*", opts: { count?: string; head?: boolean } = {}) {
    const b = new FilterBuilder(this.table, "select");
    return b.select(cols, opts);
  }

  async insert(rows: any | any[]): Promise<Result<any>> {
    try {
      const list = Array.isArray(rows) ? rows : [rows];
      // Public-form special cases
      if (this.table === "contact_submissions") {
        for (const r of list) await api("/public/contact", { method: "POST", json: r });
        return ok(null);
      }
      if (this.table === "registrations" || this.table === "team_applications") {
        for (const r of list) await api("/public/submit-form", { method: "POST", json: { ...r, _kind: this.table } });
        return ok(null);
      }
      if (this.table === "event_registrations") {
        for (const r of list) await api("/public/event-register", { method: "POST", json: r });
        return ok(null);
      }
      for (const r of list) await api(`/admin/${this.table}`, { method: "POST", json: r });
      return ok(null);
    } catch (e) { return err(e); }
  }

  async upsert(rows: any | any[], _opts?: any): Promise<Result<any>> {
    try {
      const list = Array.isArray(rows) ? rows : [rows];
      for (const r of list) {
        if (this.table === "site_content") {
          await api(`/admin/site_content`, { method: "POST", json: { key: r.key, value: r.value } });
        } else if (r.id) {
          await api(`/admin/${this.table}/${encodeURIComponent(r.id)}`, { method: "PATCH", json: r });
        } else {
          await api(`/admin/${this.table}`, { method: "POST", json: r });
        }
      }
      return ok(null);
    } catch (e) { return err(e); }
  }

  update(patch: any) { return new FilterBuilder(this.table, "update", patch); }
  delete()           { return new FilterBuilder(this.table, "delete"); }
}

// ─── Auth surface ───────────────────────────────────────────────────────────
const authApi = {
  async signInWithPassword({ email, password }: { email: string; password: string }) {
    try {
      const r = await api<{ user: any }>("/auth/login", { method: "POST", json: { email, password } });
      const session = { user: r.user };
      emit("SIGNED_IN", session);
      return { data: { session, user: r.user }, error: null };
    } catch (e) { return { data: { session: null, user: null }, error: { message: (e as ApiError).message } }; }
  },
  async signUp({ email, password, options }: { email: string; password: string; options?: any }) {
    try {
      const meta = options?.data ?? {};
      const r = await api<{ user: any }>("/auth/signup", {
        method: "POST",
        json: { email, password, full_name: meta.full_name || email, phone: meta.phone, college: meta.college, branch: meta.branch, year: meta.year },
      });
      const session = { user: r.user };
      emit("SIGNED_IN", session);
      return { data: { session, user: r.user }, error: null };
    } catch (e) { return { data: { session: null, user: null }, error: { message: (e as ApiError).message } }; }
  },
  async signOut() {
    try { await api("/auth/logout", { method: "POST" }); } catch { /* ignore */ }
    emit("SIGNED_OUT", null);
    return { error: null };
  },
  async getSession() {
    const me = await fetchMe();
    return { data: { session: me ? { user: me.user } : null }, error: null };
  },
  async getUser() {
    const me = await fetchMe();
    return { data: { user: me?.user ?? null }, error: null };
  },
  onAuthStateChange(cb: Listener) {
    listeners.add(cb);
    // Fire initial state asynchronously
    fetchMe().then((me) => cb("INITIAL_SESSION", me ? { user: me.user } : null));
    return {
      data: {
        subscription: {
          unsubscribe: () => listeners.delete(cb),
        },
      },
    };
  },
};

// ─── Storage surface (stub — call /api/storage/upload directly from new code) ──
const storageApi = {
  from(bucket: string) {
    return {
      async upload(path: string, file: File, _opts?: any) {
        try {
          const fd = new FormData();
          fd.append("file", file);
          fd.append("bucket", bucket);
          fd.append("path", path);
          const r = await api<{ file_path: string }>("/storage/upload", { method: "POST", body: fd as any });
          return { data: { path: r.file_path }, error: null };
        } catch (e) { return { data: null, error: { message: (e as ApiError).message } }; }
      },
    };
  },
};

// ─── Functions surface (named-RPC compatibility) ───────────────────────────
const functionsApi = {
  async invoke(name: string, opts: { body?: any } = {}) {
    try {
      if (name === "sign-image") {
        const r = await api<{ url: string }>("/storage/sign", { method: "POST", json: opts.body });
        return { data: { url: r.url }, error: null };
      }
      if (name === "admin-reset-password") {
        await api(`/admin/users/${encodeURIComponent(opts.body?.user_id)}/password`, {
          method: "PATCH",
          json: { new_password: opts.body?.new_password },
        });
        return { data: { ok: true }, error: null };
      }
      throw new Error(`Unknown function: ${name}`);
    } catch (e) { return { data: null, error: { message: (e as ApiError).message } }; }
  },
};

export const supabase = {
  from: (table: string) => new TableBuilder(table),
  auth: authApi,
  storage: storageApi,
  functions: functionsApi,
};
