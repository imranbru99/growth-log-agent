export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  notifyOnChange: boolean;
  role: AppRole;
  permissions: string[];
};

export type FormState = { error: string };

export type ChangeKind = "first" | "gained" | "lost" | "same";
