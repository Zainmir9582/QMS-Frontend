import { Gender } from "next-auth/providers/kakao";

export interface Province {
  id: string;
  name: string;
}

export interface City {
  id: string;
  name: string;
  province: Province;
}

export interface Convocation {
  id: string;
  title: string;
  is_active: boolean;
  start_date: string;
}

export interface Convocation_Location {
  id: string;
  start_date: string;
  convocation: Convocation;
  location: Location;
}

export interface Location {
  id: string;
  venueName: string;
  address: boolean;
}

export interface DegreeProgram {
  id: string;
  abbreviation: string;
  title: string;
}

export interface studyProgram {
  id: string;
  abbreviation: string;
  title: string;
}
export interface Phase {
  id: string;
  name: string;
}
export interface Student {
  id: string;
  name: string;
  vuid: string;
  email: string;
  gender: string;
  phone: string;
  address: string;
  cnic: string;
  photo: string;
  is_active: boolean;
  convocation: Convocation;
  location: Location;
  degree: DegreeProgram;
  studyProgram: studyProgram;
  phase: Phase;
  blockReason: string;
  is_blocked: boolean;
}
export interface StudentPagedata {
  pagedata: MetaData;
  students: Student[];
}
export interface MetaData {
  page: number;
  take: number;
  itemCount: number;
  pageCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

// export interface gender {
//   id: string;
//   name: string;
// }
