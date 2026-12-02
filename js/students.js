import { supabaseClient } from "../src/supabaseClient.js";
document.addEventListener("DOMContentLoaded", async () => {

    // ==========================================
    // 1. GET HTML ELEMENTS
    // ==========================================

    const studentsTable = document.getElementById("studentsTable");
    const searchInput = document.getElementById("searchInput");
    const searchButton = document.getElementById("searchButton");
    const refreshButton = document.getElementById("refreshButton");

    const studentMessage = document.getElementById("studentMessage");
    const recordCount = document.getElementById("recordCount");

    // Add Student elements
    const addForm = document.getElementById("addStudentForm");
    const studentForm = document.getElementById("studentForm");
    const showAddForm = document.getElementById("showAddForm");
    const cancelAddForm = document.getElementById("cancelAddForm");
    const saveButton = document.getElementById("saveStudentButton");

    // Edit Student elements
    const editForm = document.getElementById("editStudentForm");
    const updateStudentForm = document.getElementById("updateStudentForm");
    const cancelEditForm = document.getElementById("cancelEditForm");
    const updateButton = document.getElementById("updateStudentButton");

    const logoutButton = document.getElementById("logoutButton");


    // ==========================================
    // 2. CHECK USER SESSION
    // ==========================================

    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {
        window.location.href = "index.html";
        return;
    }


    // ==========================================
    // 3. DISPLAY STUDENTS
    // ==========================================

    async function loadStudents(search = "") {

        studentsTable.innerHTML =
            '<tr><td colspan="8">Loading students...</td></tr>';

        let query = supabaseClient
            .from("students")
            .select(`
                student_id,
                student_no,
                first_name,
                last_name,
                course,
                year_level,
                email
            `)
            .order("student_id", { ascending: true });

        // Search functionality
        if (search.trim() !== "") {

            const term = search.trim();

            query = query.or(
    `first_name.ilike.%${term}%,last_name.ilike.%${term}%,student_no.ilike.%${term}%,course.ilike.%${term}%,email.ilike.%${term}%`
);
        }

        const { data: students, error } = await query;

        if (error) {

            console.error("Loading error:", error);

            studentsTable.innerHTML =
                '<tr><td colspan="8">Unable to load students.</td></tr>';

            studentMessage.textContent = error.message;
            studentMessage.style.color = "red";

            return;
        }

        studentsTable.innerHTML = "";

        if (!students || students.length === 0) {

            studentsTable.innerHTML =
                '<tr><td colspan="8">No students found.</td></tr>';

            recordCount.textContent = "0 records found";

            return;
        }


        // Create student rows
        students.forEach(student => {

            const row = document.createElement("tr");

            const values = [
                student.student_id,
                student.student_no,
                student.first_name,
                student.last_name,
                student.course,
                student.year_level,
                student.email
            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value ?? "-";

                row.appendChild(cell);

            });


            // ==========================================
            // EDIT BUTTON
            // ==========================================

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");

            editButton.textContent = "Edit";
            editButton.className = "edit-button";
            editButton.type = "button";

            editButton.addEventListener("click", () => {

                document.getElementById("editStudentId").value =
                    student.student_id;

                document.getElementById("editStudentNo").value =
                    student.student_no ?? "";

                document.getElementById("editFirstName").value =
                    student.first_name ?? "";

                document.getElementById("editLastName").value =
                    student.last_name ?? "";

                document.getElementById("editCourse").value =
                    student.course ?? "";

                document.getElementById("editYearLevel").value =
                    student.year_level ?? "";

                document.getElementById("editEmail").value =
                    student.email ?? "";

                addForm.hidden = true;
                editForm.hidden = false;

                studentMessage.textContent = "";

                editForm.scrollIntoView({
                    behavior: "smooth"
                });

            });


            // ==========================================
            // DELETE BUTTON
            // ==========================================

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", async () => {

                const confirmed = confirm(
                    `Are you sure you want to delete ${student.first_name} ${student.last_name}?`
                );

                if (!confirmed) return;

                deleteButton.disabled = true;
                deleteButton.textContent = "Deleting...";

                try {

                    const { error } = await supabaseClient
                        .from("students")
                        .delete()
                        .eq("student_id", student.student_id);

                    if (error) throw error;

                    studentMessage.textContent =
                        "Student deleted successfully!";

                    studentMessage.style.color = "green";

                    await loadStudents(searchInput.value);

                } catch (error) {

                    console.error("Delete error:", error);

                    studentMessage.textContent =
                        "Unable to delete student: " + error.message;

                    studentMessage.style.color = "red";

                    deleteButton.disabled = false;
                    deleteButton.textContent = "Delete";
                    deleteButton.className = "delete-button";

                }

            });


            const buttonContainer = document.createElement("div");

buttonContainer.className = "action-buttons";

buttonContainer.appendChild(editButton);
buttonContainer.appendChild(deleteButton);

actionCell.appendChild(buttonContainer);

row.appendChild(actionCell);

            studentsTable.appendChild(row);

        });

        recordCount.textContent =
            `Showing ${students.length} student records`;

    }


    // ==========================================
    // 4. SHOW ADD STUDENT FORM
    // ==========================================

    showAddForm.addEventListener("click", () => {

        editForm.hidden = true;

        addForm.hidden = false;

        studentForm.reset();

        studentMessage.textContent = "";

        addForm.scrollIntoView({
            behavior: "smooth"
        });

    });


    // ==========================================
    // 5. CANCEL ADD STUDENT
    // ==========================================

    cancelAddForm.addEventListener("click", () => {

        addForm.hidden = true;

        studentForm.reset();

    });


    // ==========================================
    // 6. ADD STUDENT
    // ==========================================

    studentForm.addEventListener("submit", async event => {

        event.preventDefault();

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        const newStudent = {

            student_no: document.getElementById("studentNo").value.trim(),

            first_name: document.getElementById("firstName").value.trim(),

            last_name: document.getElementById("lastName").value.trim(),

            course: document.getElementById("course").value.trim(),

            year_level: Number(
                document.getElementById("yearLevel").value
            ),

            email: document.getElementById("email").value.trim()

        };

        try {

            const { error } = await supabaseClient
                .from("students")
                .insert([newStudent]);

            if (error) throw error;

            studentMessage.textContent =
                "Student added successfully!";

            studentMessage.style.color = "green";

            studentForm.reset();

            addForm.hidden = true;

            searchInput.value = "";

            await loadStudents();

        } catch (error) {

            console.error("Add error:", error);

            studentMessage.textContent =
                "Unable to add student: " + error.message;

            studentMessage.style.color = "red";

        } finally {

            saveButton.disabled = false;
            saveButton.textContent = "Save Student";

        }

    });


    // ==========================================
    // 7. UPDATE STUDENT
    // ==========================================

    updateStudentForm.addEventListener("submit", async event => {

        event.preventDefault();

        updateButton.disabled = true;
        updateButton.textContent = "Updating...";

        const studentId =
            document.getElementById("editStudentId").value;

        const updatedStudent = {

            student_no: document.getElementById("editStudentNo").value.trim(),

            first_name: document.getElementById("editFirstName").value.trim(),

            last_name: document.getElementById("editLastName").value.trim(),

            course: document.getElementById("editCourse").value.trim(),

            year_level: Number(
                document.getElementById("editYearLevel").value
            ),

            email: document.getElementById("editEmail").value.trim()

        };

        try {

            const { error } = await supabaseClient
                .from("students")
                .update(updatedStudent)
                .eq("student_id", studentId);

            if (error) throw error;

            studentMessage.textContent =
                "Student updated successfully!";

            studentMessage.style.color = "green";

            editForm.hidden = true;

            updateStudentForm.reset();

            searchInput.value = "";

            await loadStudents();

        } catch (error) {

            console.error("Update error:", error);

            studentMessage.textContent =
                "Unable to update student: " + error.message;

            studentMessage.style.color = "red";

        } finally {

            updateButton.disabled = false;
            updateButton.textContent = "Update Student";

        }

    });


    // ==========================================
    // 8. CANCEL EDIT
    // ==========================================

    cancelEditForm.addEventListener("click", () => {

        editForm.hidden = true;

        updateStudentForm.reset();

    });


    // ==========================================
    // 9. SEARCH STUDENTS
    // ==========================================

    searchButton.addEventListener("click", () => {

        loadStudents(searchInput.value);

    });

    searchInput.addEventListener("keydown", event => {

        if (event.key === "Enter") {

            loadStudents(searchInput.value);

        }

    });


    // ==========================================
    // 10. REFRESH STUDENTS
    // ==========================================

    refreshButton.addEventListener("click", () => {

        searchInput.value = "";

        studentMessage.textContent = "";

        loadStudents();

    });


    // ==========================================
    // 11. LOGOUT
    // ==========================================

    logoutButton.addEventListener("click", async () => {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {

            alert(error.message);

            return;

        }

        window.location.href = "logout.html";

    });


    // ==========================================
    // 12. INITIAL LOAD
    // ==========================================

    await loadStudents();

});
