export interface IScopeConstructor {
    name: string;
}
export interface ScopeJSON {
    name: string;
    functions: Record<string, string>;
    variables: {
        var: Record<string, number>;
        let: Record<string, number>;
    };
}
export declare class Scope {
    #private;
    name: string;
    functions: Map<string, string>;
    modules: Map<string, string>;
    variableIDs: {
        var: Record<string, number>;
        let: Record<string, number>;
    };
    constructor(data: IScopeConstructor);
    addFunction(name: string, f: string, overwrite?: boolean): void;
    scopeFunctions(): string;
    scopeModules(): string;
    registerVariable(name: string, type?: "var" | "let"): number;
    getVariableID(name: string, type?: "var" | "let"): number | undefined;
    getVariableType(name: string): "var" | "let" | undefined;
    deleteVariable(varName: string, type?: "var" | "let"): void;
    setEnvironment(key: string | string[], value: unknown): void;
    getEnvironment(...keys: string[]): any;
    deleteEnvironment(key: string): void;
    clone(cloneEnv?: boolean): Scope;
    toJSON(): ScopeJSON;
    static globalScope(): Scope;
    static transverseGet<T = any>(obj: object, ...args: string[]): T | undefined;
    static transverseSet(obj: object, value: any, ...args: string[]): any;
}
//# sourceMappingURL=Scope.d.ts.map