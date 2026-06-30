// utils/formatDate.ts

export const formatDate = (
    date: Date | string,
    locale: string = 'en-US',
    options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' }
): string => {
    try {
        const parsedDate = typeof date === 'string' ? new Date(date) : date;
        return new Intl.DateTimeFormat(locale, options).format(parsedDate);
    } catch (error) {
        console.warn('Invalid date:', date);
        return '';
    }
};
