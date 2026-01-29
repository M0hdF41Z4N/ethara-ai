import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { employeeAPI, attendanceAPI } from '../services/api';
import { useForm } from '../hooks/useForm';
import FormField from './common/FormField';
import { Toast } from './common/Feedback';
import './AttendanceManager.css';

const AttendanceCalendar = memo(({ records, currentMonth, currentYear, onMonthChange }) => {
    const daysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
    const monthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(new Date(currentYear, currentMonth));

    const calendarDays = useMemo(() => {
        const days = [];
        const prevMonthDays = daysInMonth(currentMonth - 1, currentYear);
        for (let i = firstDayOfMonth - 1; i >= 0; i--) {
            days.push({ day: prevMonthDays - i, month: currentMonth - 1, year: currentYear, isCurrentMonth: false });
        }
        const totalDays = daysInMonth(currentMonth, currentYear);
        for (let i = 1; i <= totalDays; i++) {
            days.push({ day: i, month: currentMonth, year: currentYear, isCurrentMonth: true });
        }
        const remainingSteps = 42 - days.length;
        for (let i = 1; i <= remainingSteps; i++) {
            days.push({ day: i, month: currentMonth + 1, year: currentYear, isCurrentMonth: false });
        }
        return days;
    }, [currentMonth, currentYear, firstDayOfMonth]);

    const recordMap = useMemo(() => {
        const map = {};
        records.forEach(r => { map[r.date] = r; });
        return map;
    }, [records]);

    const isToday = (day, month, year) => {
        const today = new Date();
        return today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
    };

    return (
        <div className="calendar-container">
            <div className="calendar-header">
                <h3>{monthName} {currentYear}</h3>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-outline btn-sm" onClick={() => onMonthChange(-1)}>← Prev</button>
                    <button className="btn btn-outline btn-sm" onClick={() => onMonthChange(1)}>Next →</button>
                </div>
            </div>
            <div className="calendar-grid">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                    <div key={d} className="calendar-day-label">{d}</div>
                ))}
                {calendarDays.map((d, i) => {
                    const dateStr = `${d.year}-${String(d.month + 1).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
                    const record = recordMap[dateStr];
                    return (
                        <div key={`${dateStr}-${i}`} className={`calendar-cell ${!d.isCurrentMonth ? 'other-month' : ''} ${isToday(d.day, d.month, d.year) ? 'today' : ''}`}>
                            <span className="day-number">{d.day}</span>
                            {record && (
                                <div className={`attendance-indicator ${record.is_present ? 'indicator-present' : 'indicator-absent'}`}>
                                    {record.is_present ? 'Present' : 'Absent'}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
});

function AttendanceManager() {
    const [employees, setEmployees] = useState([]);
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [toast, setToast] = useState(null);
    const [viewMode, setViewMode] = useState('calendar');
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

    const loadEmployees = useCallback(async () => {
        try {
            const data = await employeeAPI.getAll();
            setEmployees(data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadEmployees(); }, [loadEmployees]);

    const { values, errors, isSubmitting, handleChange, handleSubmit, setFieldValue } = useForm({
        employee_id: '',
        date: new Date().toISOString().split('T')[0],
        is_present: true,
    }, async (formValues) => {
        await attendanceAPI.create(formValues);
        setToast({ type: 'success', message: 'Attendance recorded' });
        loadHistory(formValues.employee_id);
    });

    const loadHistory = useCallback(async (empId) => {
        if (!empId) return;
        setHistoryLoading(true);
        try {
            const data = await attendanceAPI.getByEmployee(empId);
            setAttendanceRecords(data);
        } finally {
            setHistoryLoading(false);
        }
    }, []);

    useEffect(() => { loadHistory(values.employee_id); }, [values.employee_id, loadHistory]);

    const handleMonthChange = useCallback((offset) => {
        let nextMonth = currentMonth + offset;
        let nextYear = currentYear;
        if (nextMonth < 0) {
            nextMonth = 11;
            nextYear -= 1;
        } else if (nextMonth > 11) {
            nextMonth = 0;
            nextYear += 1;
        }
        setCurrentMonth(nextMonth);
        setCurrentYear(nextYear);
    }, [currentMonth, currentYear]);

    const employeeOptions = useMemo(() => employees.map(e => ({ value: e.id, label: `${e.employee_id} - ${e.full_name}` })), [employees]);

    if (loading) return <div className="loading"><div className="spinner" /></div>;

    return (
        <div className="attendance-manager">
            <h2>Attendance Tracking</h2>
            <div className="card">
                <h3>Mark Attendance</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <FormField type="select" label="Employee" name="employee_id" value={values.employee_id} onChange={handleChange} error={errors.employee_id} options={employeeOptions} required />
                        <FormField type="date" label="Date" name="date" value={values.date} onChange={handleChange} error={errors.date} required />
                    </div>
                    <div className="form-group">
                        <label>Status</label>
                        <div className="radio-group">
                            <label className="radio-label">
                                <input type="radio" name="is_present" checked={values.is_present === true} onChange={() => setFieldValue('is_present', true)} />
                                <span className="status-badge status-present">✓ Present</span>
                            </label>
                            <label className="radio-label">
                                <input type="radio" name="is_present" checked={values.is_present === false} onChange={() => setFieldValue('is_present', false)} />
                                <span className="status-badge status-absent">✗ Absent</span>
                            </label>
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                        {isSubmitting ? 'Saving...' : 'Mark Attendance'}
                    </button>
                </form>
            </div>
            {values.employee_id && (
                <>
                    <div className="header-row" style={{ marginTop: '2rem' }}>
                        <h3>History</h3>
                        <div className="btn-group" style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className={`btn btn-sm ${viewMode === 'calendar' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setViewMode('calendar')}>Calendar View</button>
                            <button className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setViewMode('list')}>List View</button>
                        </div>
                    </div>
                    {historyLoading ? <div className="loading"><div className="spinner" /></div> : (
                        viewMode === 'calendar' ? (
                            <AttendanceCalendar records={attendanceRecords} currentMonth={currentMonth} currentYear={currentYear} onMonthChange={handleMonthChange} />
                        ) : (
                            <div className="card">
                                <div className="table-container">
                                    <table className="table">
                                        <thead><tr><th>Date</th><th>Status</th></tr></thead>
                                        <tbody>
                                            {attendanceRecords.map(r => (
                                                <tr key={r.id}>
                                                    <td>{new Date(r.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</td>
                                                    <td><span className={`status-badge ${r.is_present ? 'status-present' : 'status-absent'}`}>{r.is_present ? '✓ Present' : '✗ Absent'}</span></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )
                    )}
                </>
            )}
            <div className="toast-container">{toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}</div>
        </div>
    );
}

export default AttendanceManager;
