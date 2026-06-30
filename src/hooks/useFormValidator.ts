// hooks/useFormValidator.ts
import { useState } from 'react';

export type FieldRule = {
    required?: boolean;
    matchField?: string;
    pattern?: RegExp;
    message?: string;
};

export type ValidatorSchema<T> = {
    [K in keyof T]: FieldRule;
};

export function useFormValidator<T>(formValues: T, schema: ValidatorSchema<T>) {
    const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});

    const validate = () => {
        const newErrors: Partial<Record<keyof T, string>> = {};

        for (const key in schema) {
            const rules = schema[key];
            const value = (formValues as any)[key];

            if (rules.required && (!value || value.toString().trim() === '')) {
                newErrors[key] = `${capitalize(key)} is required`;
                continue; // Skip other validations if required field is empty
            }

            if (rules.pattern && value && !rules.pattern.test(value)) {
                newErrors[key] = rules.message || `${capitalize(key)} is invalid`;
            }

            if (rules.matchField && value !== (formValues as any)[rules.matchField]) {
                newErrors[key] = rules.message || `${capitalize(key)} must match ${capitalize(rules.matchField)}`;
            }
        }

        setErrors(newErrors);
        return newErrors;
    };

    const capitalize = (word: string) =>
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

    return { errors, validate };
}
