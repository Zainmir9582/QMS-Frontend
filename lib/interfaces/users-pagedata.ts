export interface Role {
  id: string;
  name: string;
}
export interface Permission {
  id: string;
  name: string;
  children: Permission[];
}

interface UserData {
  id: string;
  email: string;
  name: string;
  phone: string;
  is_active: boolean;
  emp_id: string;
  roles: Role[];
  permissions: Permission[];
}

interface PageMeta {
  page: number;
  take: number;
  itemCount: number;
  pageCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface PageData {
  data: UserData[];
  meta: PageMeta;
}

interface PageProps {
  pageData: {
    pagedata: PageData;
    roles: Role[];
  };
}
