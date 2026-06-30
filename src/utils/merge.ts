// utils/merge.ts
const isObj = (v: any) => v && typeof v === "object" && !Array.isArray(v);

/** Deep-merge plain objects; arrays are replaced. */
export const deepMerge = <T>(a: T, b: Partial<T>): T => {
    if (!isObj(a) || !isObj(b)) return { ...(a as any), ...(b as any) };
    const out: any = { ...a };
    for (const k of Object.keys(b as object)) {
        const sv: any = (b as any)[k];
        const tv: any = (a as any)[k];
        out[k] = Array.isArray(sv) ? sv : isObj(sv) ? deepMerge(isObj(tv) ? tv : {}, sv) : sv;
    }
    return out;
};
