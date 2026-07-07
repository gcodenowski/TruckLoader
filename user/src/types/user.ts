export interface User {
    id: string;
    name: string;
    username: string;
    status: string;
    password: string;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
}
