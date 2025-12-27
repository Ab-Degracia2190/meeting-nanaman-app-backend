import { Request } from 'express'
import multer from 'multer'

export interface MulterRequest extends Request {
  file?: Express.Multer.File
}

export interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  role: 'admin' | 'manager' | 'employee';
  employee_id?: string;
  is_active: boolean;
}

export interface Employee {
  id: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  email?: string;
  contact_number?: string;
  position?: string;
  department?: string;
  address?: string;
}

export interface Module {
  id: string;
  name: string;
  icon?: string;
  path: string;
  children?: Module[];
}