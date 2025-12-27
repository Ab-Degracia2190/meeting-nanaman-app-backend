import { Response } from 'express'
import EmployeesModel from '../../models/employees'
import type { MulterRequest } from '../../types'

class Employees {
  /**
   * Create a new employee
   * Accepts form data with:
   * - first_name (required)
   * - middle_name (optional)
   * - last_name (required)
   * - address (optional)
   * - contact_number (optional)
   * - email (optional)
   * - position (optional)
   * - department (optional)
   */
  public async create(req: MulterRequest & { body?: Record<string, any> }, res: Response): Promise<void> {
    try {
      const body = req.body || {}
      
      const firstName = (body.first_name ?? '').toString().trim()
      const lastName = (body.last_name ?? '').toString().trim()

      if (!firstName || !lastName) {
        res.status(400).json({ message: 'first_name and last_name are required' })
        return
      }

      // Create employee record
      const employee = await EmployeesModel.create({
        first_name: firstName,
        middle_name: (body.middle_name ?? null),
        last_name: lastName,
        address: (body.address ?? null),
        contact_number: (body.contact_number ?? null),
        email: (body.email ?? null),
        position: (body.position ?? null),
        department: (body.department ?? null),
        created_at: Date.now(),
        updated_at: Date.now()
      })

      res.status(201).json({
        message: 'Employee created successfully',
        employee: { 
          id: employee._id, 
          first_name: employee.first_name, 
          middle_name: employee.middle_name,
          last_name: employee.last_name,
          email: employee.email,
          position: employee.position,
          department: employee.department,
          contact_number: employee.contact_number,
          address: employee.address
        }
      })
    } catch (err) {
      console.error('Create employee error', err)
      res.status(500).json({ message: 'Failed to create employee', error: String(err) })
    }
  }

  /**
   * Get all employees
   */
  public async getAll(req: MulterRequest, res: Response): Promise<void> {
    try {
      const employees = await EmployeesModel.find({ deleted_at: null })
        .select('-__v')
        .sort({ created_at: -1 })
        .lean()
        .exec()

      res.json({
        message: 'Employees retrieved successfully',
        count: employees.length,
        employees
      })
    } catch (err) {
      console.error('Get employees error', err)
      res.status(500).json({ message: 'Failed to retrieve employees', error: String(err) })
    }
  }

  /**
   * Get employee by ID
   */
  public async getById(req: MulterRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params
      
      if (!id) {
        res.status(400).json({ message: 'Employee ID is required' })
        return
      }

      const employee = await EmployeesModel.findOne({ 
        _id: id, 
        deleted_at: null 
      })
        .select('-__v')
        .lean()
        .exec()

      if (!employee) {
        res.status(404).json({ message: 'Employee not found' })
        return
      }

      res.json({
        message: 'Employee retrieved successfully',
        employee
      })
    } catch (err) {
      console.error('Get employee error', err)
      res.status(500).json({ message: 'Failed to retrieve employee', error: String(err) })
    }
  }

  /**
   * Update employee
   */
  public async update(req: MulterRequest & { body?: Record<string, any> }, res: Response): Promise<void> {
    try {
      const { id } = req.params
      const body = req.body || {}
      
      if (!id) {
        res.status(400).json({ message: 'Employee ID is required' })
        return
      }

      const updateData: any = {
        updated_at: Date.now()
      }

      // Only update provided fields
      const allowedFields = ['first_name', 'middle_name', 'last_name', 'address', 'contact_number', 'email', 'position', 'department']
      for (const field of allowedFields) {
        if (body[field] !== undefined) {
          updateData[field] = body[field]
        }
      }

      const employee = await EmployeesModel.findOneAndUpdate(
        { _id: id, deleted_at: null },
        updateData,
        { new: true, runValidators: true }
      )
        .select('-__v')
        .lean()
        .exec()

      if (!employee) {
        res.status(404).json({ message: 'Employee not found' })
        return
      }

      res.json({
        message: 'Employee updated successfully',
        employee
      })
    } catch (err) {
      console.error('Update employee error', err)
      res.status(500).json({ message: 'Failed to update employee', error: String(err) })
    }
  }

  /**
   * Soft delete employee
   */
  public async delete(req: MulterRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params
      
      if (!id) {
        res.status(400).json({ message: 'Employee ID is required' })
        return
      }

      const employee = await EmployeesModel.findOneAndUpdate(
        { _id: id, deleted_at: null },
        { deleted_at: Date.now() },
        { new: true }
      )
        .lean()
        .exec()

      if (!employee) {
        res.status(404).json({ message: 'Employee not found' })
        return
      }

      res.json({
        message: 'Employee deleted successfully',
        employee: {
          id: employee._id,
          first_name: employee.first_name,
          last_name: employee.last_name
        }
      })
    } catch (err) {
      console.error('Delete employee error', err)
      res.status(500).json({ message: 'Failed to delete employee', error: String(err) })
    }
  }
}

export default Employees;