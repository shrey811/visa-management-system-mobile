// utils/validateFields.ts
type Rules = Record<string, { required?: boolean; matchField?: string }>;

export function validateFields<T extends Record<string, string>>(
    values: T,
    rules: Rules
): Record<keyof T, string> {
    const errors: any = {};

    Object.keys(rules).forEach((key) => {
        const rule = rules[key];
        const value = values[key];

        if (rule.required && !value.trim()) {
            errors[key] = `${capitalize(key)} is required`;
        }

        if (rule.matchField && value !== values[rule.matchField]) {
            errors[key] = `${capitalize(key)} does not match ${rule.matchField}`;
        }
    });

    return errors;
}

function capitalize(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1).replace(/([A-Z])/g, ' $1');
}
