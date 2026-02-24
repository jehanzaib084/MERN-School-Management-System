const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Import models
const Admin = require('./models/adminSchema');
const Sclass = require('./models/sclassSchema');
const Subject = require('./models/subjectSchema');
const Teacher = require('./models/teacherSchema');
const Student = require('./models/studentSchema');
const Notice = require('./models/noticeSchema');
const Complain = require('./models/complainSchema');

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Connected to MongoDB');

        // Clear existing data
        await Admin.deleteMany({});
        await Sclass.deleteMany({});
        await Subject.deleteMany({});
        await Teacher.deleteMany({});
        await Student.deleteMany({});
        await Notice.deleteMany({});
        await Complain.deleteMany({});
        console.log('Cleared existing data');

        // Hash password for all users
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        // Create Admin
        const admin = new Admin({
            name: 'Admin User',
            email: 'admin@example.com',
            password: hashedPassword,
            schoolName: 'Example School'
        });
        const savedAdmin = await admin.save();
        console.log('Admin created:', savedAdmin.email);

        // Create 20 classes
        const classes = [];
        for (let i = 1; i <= 20; i++) {
            const sclass = new Sclass({ sclassName: `Class ${i}`, school: savedAdmin._id });
            classes.push(await sclass.save());
        }
        console.log('20 classes created');

        // Create 8 subjects (distributed across classes)
        const subjectNames = ['Mathematics','Science','English','History','Geography','Computer','Physics','Chemistry'];
        const subjects = [];
        for (let i = 0; i < 8; i++) {
            const subj = new Subject({
                subName: subjectNames[i] || `Subject ${i+1}`,
                subCode: `SUB${100 + i}`,
                sessions: '30',
                sclassName: classes[i % classes.length]._id,
                school: savedAdmin._id
            });
            subjects.push(await subj.save());
        }
        console.log('8 subjects created');

        // Create a teacher for each subject
        const teachers = [];
        for (let i = 0; i < subjects.length; i++) {
            const t = new Teacher({
                name: `Teacher ${i+1}`,
                email: `teacher${i+1}@example.com`,
                password: hashedPassword,
                school: savedAdmin._id,
                teachSubject: subjects[i]._id,
                teachSclass: subjects[i].sclassName
            });
            const savedT = await t.save();
            teachers.push(savedT);
            await Subject.findByIdAndUpdate(subjects[i]._id, { teacher: savedT._id });
        }
        console.log('Teachers created and linked to subjects');

        // Create 20 students per class => 400 students
        const students = [];
        for (let ci = 0; ci < classes.length; ci++) {
            for (let r = 1; r <= 20; r++) {
                const student = new Student({
                    name: `Student C${ci+1}R${r}`,
                        email: `studentC${ci+1}R${r}@example.com`,
                    rollNum: r,
                    password: hashedPassword,
                    sclassName: classes[ci]._id,
                    school: savedAdmin._id,
                    examResult: [],
                    attendance: []
                });
                students.push(await student.save());
            }
        }
        console.log(`Created ${students.length} students`);

        // Enroll 30 students in each subject by creating examResult entries for them
        const getRandomUniqueIndices = (max, count) => {
            const indices = new Set();
            while (indices.size < count) {
                indices.add(Math.floor(Math.random() * max));
            }
            return Array.from(indices);
        };

        for (const subj of subjects) {
            const selectedIdx = getRandomUniqueIndices(students.length, Math.min(30, students.length));
            for (const idx of selectedIdx) {
                const stud = students[idx];
                // avoid duplicate examResult for same subject
                const already = stud.examResult.some(er => er.subName && er.subName.toString() === subj._id.toString());
                if (!already) {
                    stud.examResult.push({ subName: subj._id, marksObtained: Math.floor(50 + Math.random() * 51) });
                }
            }
        }

        // Save updated students (bulk-ish)
        await Promise.all(students.map(s => s.save()));
        console.log('Enrolled 30 students in each subject (as examResult entries)');

        console.log('Seeding complete');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedDatabase();