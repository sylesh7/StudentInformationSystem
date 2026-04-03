const API_BASE_URL = 'http://localhost:8080/api/students';

let students = [];
let editingStudentId = null;

// DOM Elements
const studentForm = document.getElementById('student-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const searchInput = document.getElementById('search-input');
const studentsTbody = document.getElementById('students-tbody');
const loadingDiv = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
    setupEventListeners();
    setTodayDate();
});

function setupEventListeners() {
    studentForm.addEventListener('submit', handleSubmit);
    cancelBtn.addEventListener('click', resetForm);
    searchInput.addEventListener('input', handleSearch);
}

function setTodayDate() {
    const today = new Date().toISOString().split('T')[0];
    const enrollmentDateInput = document.getElementById('enrollmentDate');
    if (!enrollmentDateInput.value) {
        enrollmentDateInput.value = today;
    }
}

// Load all students
async function loadStudents() {
    try {
        showLoading(true);
        hideError();
        
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error('Failed to fetch students');
        
        students = await response.json();
        displayStudents(students);
    } catch (error) {
        showError('Error loading students: ' + error.message);
        console.error('Error:', error);
    } finally {
        showLoading(false);
    }
}

// Display students in table
function displayStudents(studentsToDisplay) {
    if (studentsToDisplay.length === 0) {
        studentsTbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 30px; color: #999;">No students found</td></tr>';
        return;
    }
    
    studentsTbody.innerHTML = studentsToDisplay.map(student => `
        <tr>
            <td>${student.id}</td>
            <td>${student.firstName} ${student.lastName}</td>
            <td>${student.email}</td>
            <td>${student.phoneNumber || 'N/A'}</td>
            <td>${student.dateOfBirth || 'N/A'}</td>
            <td>${student.enrollmentDate || 'N/A'}</td>
            <td>${student.major || 'N/A'}</td>
            <td class="status-${student.status.toLowerCase()}">${student.status}</td>
            <td class="actions">
                <button class="btn btn-edit" onclick="editStudent(${student.id})">Edit</button>
                <button class="btn btn-delete" onclick="deleteStudent(${student.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Handle form submission
async function handleSubmit(e) {
    e.preventDefault();
    
    const studentData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phoneNumber: document.getElementById('phoneNumber').value || null,
        dateOfBirth: document.getElementById('dateOfBirth').value || null,
        enrollmentDate: document.getElementById('enrollmentDate').value || null,
        major: document.getElementById('major').value || null,
        status: document.getElementById('status').value
    };
    
    try {
        let response;
        if (editingStudentId) {
            response = await fetch(`${API_BASE_URL}/${editingStudentId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
        } else {
            response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
        }
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText);
        }
        
        resetForm();
        loadStudents();
        showSuccess(editingStudentId ? 'Student updated successfully!' : 'Student added successfully!');
    } catch (error) {
        showError('Error: ' + error.message);
        console.error('Error:', error);
    }
}

// Edit student
async function editStudent(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) throw new Error('Failed to fetch student');
        
        const student = await response.json();
        
        document.getElementById('student-id').value = student.id;
        document.getElementById('firstName').value = student.firstName;
        document.getElementById('lastName').value = student.lastName;
        document.getElementById('email').value = student.email;
        document.getElementById('phoneNumber').value = student.phoneNumber || '';
        document.getElementById('dateOfBirth').value = student.dateOfBirth || '';
        document.getElementById('enrollmentDate').value = student.enrollmentDate || '';
        document.getElementById('major').value = student.major || '';
        document.getElementById('status').value = student.status;
        
        editingStudentId = id;
        formTitle.textContent = 'Edit Student';
        submitBtn.textContent = 'Update Student';
        
        // Scroll to form
        document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        showError('Error loading student: ' + error.message);
        console.error('Error:', error);
    }
}

// Delete student
async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete student');
        
        loadStudents();
        showSuccess('Student deleted successfully!');
    } catch (error) {
        showError('Error deleting student: ' + error.message);
        console.error('Error:', error);
    }
}

// Reset form
function resetForm() {
    studentForm.reset();
    editingStudentId = null;
    formTitle.textContent = 'Add New Student';
    submitBtn.textContent = 'Add Student';
    setTodayDate();
    hideError();
}

// Search students
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    
    const filteredStudents = students.filter(student => 
        student.firstName.toLowerCase().includes(searchTerm) ||
        student.lastName.toLowerCase().includes(searchTerm) ||
        student.email.toLowerCase().includes(searchTerm) ||
        (student.major && student.major.toLowerCase().includes(searchTerm))
    );
    
    displayStudents(filteredStudents);
}

// Utility functions
function showLoading(show) {
    loadingDiv.style.display = show ? 'block' : 'none';
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
}

function hideError() {
    errorMessage.classList.remove('show');
}

function showSuccess(message) {
    errorMessage.textContent = message;
    errorMessage.style.color = '#27ae60';
    errorMessage.style.background = '#d4edda';
    errorMessage.classList.add('show');
    
    setTimeout(() => {
        hideError();
        errorMessage.style.color = '';
        errorMessage.style.background = '';
    }, 3000);
}
