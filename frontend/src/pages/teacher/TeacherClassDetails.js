import { useEffect } from "react";
import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom'
import { getClassStudents } from "../../redux/sclassRelated/sclassHandle";
import { Paper, Box, Typography, ButtonGroup, Button, Popper, Grow, ClickAwayListener, MenuList, MenuItem } from '@mui/material';
import { BlackButton, BlueButton} from "../../components/buttonStyles";
import TableTemplate from "../../components/TableTemplate";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";

const TeacherClassDetails = () => {
    const navigate = useNavigate()
    const dispatch = useDispatch();
    const { sclassStudents, loading, error, getresponse } = useSelector((state) => state.sclass);

    const { currentUser } = useSelector((state) => state.user);
    const classID = currentUser.teachSclass?._id
    const subjectID = currentUser.teachSubject?._id

    useEffect(() => {
        dispatch(getClassStudents(classID));
    }, [dispatch, classID])

    if (error) {
        console.log(error)
    }

    const studentColumns = [
        { id: 'name', label: 'Name', minWidth: 170 },
        { id: 'rollNum', label: 'Roll Number', minWidth: 100 },
        { id: 'attendancePercent', label: 'Attendance %', minWidth: 120 },
    ]

    const studentRows = sclassStudents.map((student) => {
        // compute attendance percentage for current teacher subject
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

        return {
            name: student.name,
            rollNum: student.rollNum,
            attendancePercent,
            id: student._id,
        };
    })

    const StudentsButtonHaver = ({ row }) => {
        const handleMarks = () => {
            navigate(`/Teacher/class/student/marks/${row.id}/${subjectID}`)
        };
        return (
            <>
                <BlueButton
                    variant="contained"
                    onClick={() =>
                        navigate("/Teacher/class/student/" + row.id)
                    }
                >
                    View
                </BlueButton>
                <BlueButton variant="contained" onClick={handleMarks}>Provide Marks</BlueButton>
            </>
        );
    };

    return (
        <>
            {loading ? (
                <div>Loading...</div>
            ) : (
                <>
                    <Typography variant="h4" align="center" gutterBottom>
                        Class Details
                    </Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px', marginBottom: '8px' }}>
                        <Button variant="contained" onClick={() => navigate('/Teacher/class/attendance')}>Whole Class Attendance</Button>
                    </Box>
                    {getresponse ? (
                        <>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                                <Button variant="contained" onClick={() => navigate('/Teacher/class/attendance')}>Whole Class Attendance</Button>
                            </Box>
                        </>
                    ) : (
                        <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                            <Typography variant="h5" gutterBottom>
                                Students List:
                            </Typography>

                            {Array.isArray(sclassStudents) && sclassStudents.length > 0 &&
                                <TableTemplate buttonHaver={StudentsButtonHaver} columns={studentColumns} rows={studentRows} />
                            }
                        </Paper>
                    )}
                </>
            )}
        </>
    );
};

export default TeacherClassDetails;