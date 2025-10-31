// This is a standalone script to seed your Firestore database with mock data.
// You can run this script from your terminal using:
// npx tsx src/lib/seed-db.ts

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, writeBatch, doc } from 'firebase/firestore';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { firebaseConfig } from '@/firebase/config';
import { mockUsers, mockInitialAttendance, mockPayrollData, mockOpenPositions, mockPerformanceRecords, mockCandidates } from './mock-data';

// --- Initialize Firebase Admin SDK ---
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const auth = getAuth(firebaseApp);

async function seedDatabase() {
    console.log('Starting database seed...');
    const batch = writeBatch(db);

    // 1. Seed Users and Auth
    console.log('Seeding Users and creating Auth accounts...');
    for (const user of mockUsers) {
        try {
            // Create user in Firebase Authentication
            await createUserWithEmailAndPassword(auth, user.email, 'password');
            console.log(`Created auth user: ${user.email}`);
            
            // Add user profile to Firestore
            const userRef = doc(db, "users", user.uid);
            batch.set(userRef, {
                uid: user.uid,
                name: user.name,
                email: user.email,
                role: user.role,
                title: user.title,
                department: user.department,
                avatar: `https://picsum.photos/seed/${user.uid}/40/40`
            });
             console.log(`Added user ${user.name} to batch.`);
        } catch (error: any) {
            if (error.code === 'auth/email-already-in-use') {
                console.warn(`Auth user ${user.email} already exists. Skipping auth creation.`);
                // Still add firestore doc
                const userRef = doc(db, "users", user.uid);
                batch.set(userRef, {
                    uid: user.uid,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    title: user.title,
                    department: user.department,
                    avatar: `https://picsum.photos/seed/${user.uid}/40/40`
                });
            } else {
                console.error(`Error creating user ${user.email}:`, error);
            }
        }
    }

    // 2. Seed Attendance
    console.log('Seeding Attendance records...');
    for (const record of mockInitialAttendance) {
        const attendanceRef = doc(collection(db, "attendance"));
        batch.set(attendanceRef, { ...record, date: record.date.toISOString() });
    }

    // 3. Seed Payroll
    console.log('Seeding Payroll records...');
    for (const record of mockPayrollData) {
        const payrollRef = doc(collection(db, "payroll"));
        batch.set(payrollRef, record);
    }
    
    // 4. Seed Open Positions
    console.log('Seeding Open Positions...');
    for (const position of mockOpenPositions) {
        const positionRef = doc(db, "open_positions", position.id);
        batch.set(positionRef, position);
    }

    // 5. Seed Performance Records
    console.log('Seeding Performance records...');
    for (const record of mockPerformanceRecords) {
        // Use employeeId as the document ID for easy lookup
        const performanceRef = doc(db, "performance", record.employeeId);
        batch.set(performanceRef, record);
    }

    // 6. Seed Candidates
    console.log('Seeding Candidates...');
    for (const candidate of mockCandidates) {
        const candidateRef = doc(db, "candidates", candidate.id);
        batch.set(candidateRef, candidate);
    }

    try {
        await batch.commit();
        console.log('Database seeded successfully!');
    } catch (error) {
        console.error('Error committing batch:', error);
    }
    
    // It's important to exit the script, otherwise it will hang
    process.exit(0);
}

seedDatabase();
