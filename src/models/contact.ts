export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponse extends ContactPayload {
  id: number;
  created_at: string;
}