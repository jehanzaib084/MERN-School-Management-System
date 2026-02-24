import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Box, Paper, Typography, Button, Checkbox, FormControlLabel, TextField, List, ListItem, Divider } from '@mui/material';
import { getClassStudents } from '../../redux/sclassRelated/sclassHandle';
import { postStudentsAttendanceBulk } from '../../redux/studentRelated/studentHandle';

const TeacherClassAttendance = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { sclassStudents } = useSelector((state) => state.sclass);
    const { currentUser } = useSelector((state) => state.user);

    const classID = currentUser.teachSclass?._id;
    const subjectID = currentUser.teachSubject?._id;

    const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
    const [checks, setChecks] = useState({});

    useEffect(() => {
        if (classID) dispatch(getClassStudents(classID));
    }, [dispatch, classID]);

    useEffect(() => {
        if (Array.isArray(sclassStudents)) {
            const initial = {};
            sclassStudents.forEach(s => {
                // default checkbox from existing attendance on selected date for this subject
                let checked = false;
                if (subjectID && Array.isArray(s.attendance)) {
                    const existing = s.attendance.find(a => a.subName && a.subName.toString() === subjectID && new Date(a.date).toDateString() === new Date(date).toDateString());
                    if (existing && (existing.status || '').toString().toLowerCase() === 'present') checked = true;
                }
                initial[s._id] = checked;
            });
            setChecks(initial);
        }
    }, [sclassStudents]);

    const toggleAll = (value) => {
        const next = { ...checks };
        Object.keys(next).forEach(k => next[k] = value);
        setChecks(next);
    }

    const handleToggle = (id) => {
        setChecks(prev => ({ ...prev, [id]: !prev[id] }));
    }

    const handleSubmit = async () => {
        const statuses = Object.keys(checks).map(id => ({ studentId: id, status: checks[id] ? 'Present' : 'Absent' }));
        const payload = { subName: subjectID, date, statuses };
        await dispatch(postStudentsAttendanceBulk(payload));
        navigate('/Teacher/class');
    }

    return (
        <Box>
            <Typography variant="h4" align="center" gutterBottom>
                Whole Class Attendance
            </Typography>

            <Paper sx={{ padding: 2, margin: 2 }}>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', marginBottom: 2 }}>
                    <TextField
                        label="Date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                    />

                    <Button variant="contained" onClick={() => toggleAll(true)}>Mark All Present</Button>
                    <Button variant="outlined" onClick={() => toggleAll(false)}>Mark All Absent</Button>
                </Box>

                <Divider />

                <List>
                    {Array.isArray(sclassStudents) && sclassStudents.map(student => {
                        // compute attendance percentage for display
                        let attendancePercent = 'N/A';
                        try {
                            if (subjectID && Array.isArray(student.attendance)) {
                                const attForSub = student.attendance.filter(a => a.subName && a.subName.toString() === subjectID);
                                const total = attForSub.length;
                                const present = attForSub.filter(a => (a.status || '').toString().toLowerCase() === 'present').length;
                                attendancePercent = total > 0 ? ((present / total) * 100).toFixed(1) + '%' : '0%';
                            }
                        } catch (e) {
                            attendancePercent = 'N/A';
                        }

                        return (
                            <ListItem key={student._id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography>{student.name} ({student.rollNum})</Typography>
                                    <Typography variant="caption" color="text.secondary">{student.email}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Typography>{attendancePercent}</Typography>
                                    <FormControlLabel
                                        control={<Checkbox checked={!!checks[student._id]} onChange={() => handleToggle(student._id)} />}
                                        label={checks[student._id] ? 'Present' : 'Absent'}
                                    />
                                </Box>
                            </ListItem>
                        )
                    })}
                </List>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, marginTop: 2 }}>
                    <Button variant="outlined" onClick={() => navigate('/Teacher/class')}>Cancel</Button>
                    <Button variant="contained" onClick={handleSubmit}>Submit Attendance</Button>
                </Box>
            </Paper>
        </Box>
    );
}

export default TeacherClassAttendance;
