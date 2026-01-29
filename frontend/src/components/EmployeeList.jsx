import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { employeeAPI } from '../services/api';
import { useForm } from '../hooks/useForm';
import FormField from './common/FormField';
import { Toast, Modal } from './common/Feedback';
import './EmployeeList.css';

const EmployeeRow = memo(({ employee, onDeleteRequest }) => (
    <tr>
        <td><span className="badge">{employee.employee_id}</span></td>
        <td className="font-semibold">{employee.full_name}</td>
        <td>{employee.email}</td>
        <td>{employee.department}</td>
        <td>
            <button
                onClick={() => onDeleteRequest(employee)}
                className="btn btn-danger btn-sm"
            >
                Delete
            </button>
        </td>
    </tr>
));

function EmployeeList() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [showAddForm, setShowAddForm] = useState(false);

    const fetchEmployees = useCallback(async () => {
        try {
            setLoading(true);
            const data = await employeeAPI.getAll();
            setEmployees(data);
        } catch (err) {
            setToast({ type: 'error', message: err.message });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

    const { values, errors, isSubmitting, handleChange, handleSubmit, resetForm } = useForm({
        employee_id: '',
        full_name: '',
        email: '',
        department: '',
    }, async (formValues) => {
        await employeeAPI.create(formValues);
        setToast({ type: 'success', message: 'Employee registered!' });
        resetForm();
        setShowAddForm(false);
        fetchEmployees();
    });

    const confirmDelete = async () => {
        try {
            await employeeAPI.delete(deleteTarget.id);
            setToast({ type: 'success', message: 'Employee removed' });
            setDeleteTarget(null);
            fetchEmployees();
        } catch (err) {
            setToast({ type: 'error', message: err.message });
        }
    };

    const employeeTable = useMemo(() => (
        <div className="card">
            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Department</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {employees.map((emp) => (
                            <EmployeeRow key={emp.id} employee={emp} onDeleteRequest={setDeleteTarget} />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    ), [employees]);

    if (loading) return <div className="loading"><div className="spinner" /></div>;

    return (
        <div className="employee-list">
            <div className="header-row">
                <h2>Employees</h2>
                <button onClick={() => setShowAddForm(!showAddForm)} className="btn btn-primary">
                    {showAddForm ? 'Cancel' : 'Register New'}
                </button>
            </div>

            {showAddForm && (
                <div className="card add-form">
                    <form onSubmit={handleSubmit}>
                        <div className="form-row">
                            <FormField label="ID" name="employee_id" value={values.employee_id} onChange={handleChange} error={errors.employee_id} required />
                            <FormField label="Name" name="full_name" value={values.full_name} onChange={handleChange} error={errors.full_name} required />
                        </div>
                        <div className="form-row">
                            <FormField label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} required />
                            <FormField label="Department" name="department" value={values.department} onChange={handleChange} error={errors.department} required />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : 'Add Employee'}
                        </button>
                    </form>
                </div>
            )}

            {employees.length === 0 ? <p>No records.</p> : employeeTable}

            <div className="toast-container">
                {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            </div>

            <Modal
                isOpen={!!deleteTarget}
                title="Confirm Deletion"
                message={`Remove ${deleteTarget?.full_name}? This will delete all attendance history.`}
                confirmText="Delete"
                confirmKind="danger"
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}

export default EmployeeList;
