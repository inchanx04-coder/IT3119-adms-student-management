import { supabaseClient } from "../src/supabaseClient.js";
document.addEventListener("DOMContentLoaded", async () => {

    // ==========================================
    // 1. GET HTML ELEMENTS
    // ==========================================

    const coursesTable = document.getElementById("coursesTable");
    const searchInput = document.getElementById("searchInput");
    const searchButton = document.getElementById("searchButton");
    const refreshButton = document.getElementById("refreshButton");

    const courseMessage = document.getElementById("courseMessage");
    const recordCount = document.getElementById("recordCount");

    const addForm = document.getElementById("addCourseForm");
    const courseForm = document.getElementById("courseForm");
    const showAddForm = document.getElementById("showAddForm");
    const cancelAddForm = document.getElementById("cancelAddForm");
    const saveButton = document.getElementById("saveCourseButton");

    const editForm = document.getElementById("editCourseForm");
    const updateCourseForm = document.getElementById("updateCourseForm");
    const cancelEditForm = document.getElementById("cancelEditForm");
    const updateButton = document.getElementById("updateCourseButton");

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
    // 3. DISPLAY COURSES
    // ==========================================

    async function loadCourses(search = "") {

        coursesTable.innerHTML =
            '<tr><td colspan="5">Loading courses...</td></tr>';

        let query = supabaseClient
            .from("courses")
            .select(`
                course_id,
                course_code,
                course_name,
                department
            `)
            .order("course_id", { ascending: true });

        if (search.trim() !== "") {

            const term = search.trim();

            query = query.or(
                `course_code.ilike.%${term}%,course_name.ilike.%${term}%,department.ilike.%${term}%`
            );
        }

        const { data: courses, error } = await query;

        if (error) {

            console.error("Loading courses error:", error);

            coursesTable.innerHTML =
                '<tr><td colspan="5">Unable to load courses.</td></tr>';

            courseMessage.textContent = error.message;
            courseMessage.style.color = "red";

            return;
        }

        coursesTable.innerHTML = "";

        if (!courses || courses.length === 0) {

            coursesTable.innerHTML =
                '<tr><td colspan="5">No courses found.</td></tr>';

            recordCount.textContent = "0 records found";

            return;
        }


        // CREATE COURSE ROWS

        courses.forEach(course => {

            const row = document.createElement("tr");

            const values = [
                course.course_id,
                course.course_code,
                course.course_name,
                course.department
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

                document.getElementById("editCourseId").value =
                    course.course_id;

                document.getElementById("editCourseCode").value =
                    course.course_code ?? "";

                document.getElementById("editCourseName").value =
                    course.course_name ?? "";

                document.getElementById("editDepartment").value =
                    course.department ?? "";

                addForm.hidden = true;
                editForm.hidden = false;

                courseMessage.textContent = "";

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
                    `Are you sure you want to delete ${course.course_code}?`
                );

                if (!confirmed) return;

                deleteButton.disabled = true;
                deleteButton.textContent = "Deleting...";

                try {

                    const { error } = await supabaseClient
                        .from("courses")
                        .delete()
                        .eq("course_id", course.course_id);

                    if (error) throw error;

                    courseMessage.textContent =
                        "Course deleted successfully!";

                    courseMessage.style.color = "green";

                    await loadCourses(searchInput.value);

                } catch (error) {

                    console.error("Delete course error:", error);

                    courseMessage.textContent =
                        "Unable to delete course: " + error.message;

                    courseMessage.style.color = "red";

                    deleteButton.disabled = false;
                    deleteButton.textContent = "Delete";

                }

            });


            // BUTTON CONTAINER

            const buttonContainer = document.createElement("div");

            buttonContainer.className = "action-buttons";

            buttonContainer.appendChild(editButton);
            buttonContainer.appendChild(deleteButton);

            actionCell.appendChild(buttonContainer);

            row.appendChild(actionCell);

            coursesTable.appendChild(row);

        });

        recordCount.textContent =
            `Showing ${courses.length} course records`;

    }


    // ==========================================
    // 4. SHOW ADD COURSE FORM
    // ==========================================

    showAddForm.addEventListener("click", () => {

        editForm.hidden = true;
        addForm.hidden = false;

        courseForm.reset();
        courseMessage.textContent = "";

        addForm.scrollIntoView({
            behavior: "smooth"
        });

    });


    // ==========================================
    // 5. CANCEL ADD COURSE
    // ==========================================

    cancelAddForm.addEventListener("click", () => {

        addForm.hidden = true;
        courseForm.reset();

    });


    // ==========================================
    // 6. ADD COURSE
    // ==========================================

    courseForm.addEventListener("submit", async event => {

        event.preventDefault();

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        const newCourse = {

            course_code: document.getElementById("courseCode").value.trim(),

            course_name: document.getElementById("courseName").value.trim(),

            department: document.getElementById("department").value.trim()

        };

        try {

            const { error } = await supabaseClient
                .from("courses")
                .insert([newCourse]);

            if (error) throw error;

            courseMessage.textContent =
                "Course added successfully!";

            courseMessage.style.color = "green";

            courseForm.reset();
            addForm.hidden = true;

            searchInput.value = "";

            await loadCourses();

        } catch (error) {

            console.error("Add course error:", error);

            courseMessage.textContent =
                "Unable to add course: " + error.message;

            courseMessage.style.color = "red";

        } finally {

            saveButton.disabled = false;
            saveButton.textContent = "Save Course";

        }

    });


    // ==========================================
    // 7. UPDATE COURSE
    // ==========================================

    updateCourseForm.addEventListener("submit", async event => {

        event.preventDefault();

        updateButton.disabled = true;
        updateButton.textContent = "Updating...";

        const courseId =
            document.getElementById("editCourseId").value;

        const updatedCourse = {

            course_code: document.getElementById("editCourseCode").value.trim(),

            course_name: document.getElementById("editCourseName").value.trim(),

            department: document.getElementById("editDepartment").value.trim()

        };

        try {

            const { error } = await supabaseClient
                .from("courses")
                .update(updatedCourse)
                .eq("course_id", courseId);

            if (error) throw error;

            courseMessage.textContent =
                "Course updated successfully!";

            courseMessage.style.color = "green";

            editForm.hidden = true;

            updateCourseForm.reset();

            searchInput.value = "";

            await loadCourses();

        } catch (error) {

            console.error("Update course error:", error);

            courseMessage.textContent =
                "Unable to update course: " + error.message;

            courseMessage.style.color = "red";

        } finally {

            updateButton.disabled = false;
            updateButton.textContent = "Update Course";

        }

    });


    // ==========================================
    // 8. CANCEL EDIT
    // ==========================================

    cancelEditForm.addEventListener("click", () => {

        editForm.hidden = true;
        updateCourseForm.reset();

    });


    // ==========================================
    // 9. SEARCH COURSES
    // ==========================================

    searchButton.addEventListener("click", () => {

        loadCourses(searchInput.value);

    });

    searchInput.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            loadCourses(searchInput.value);
        }

    });


    // ==========================================
    // 10. REFRESH COURSES
    // ==========================================

    refreshButton.addEventListener("click", () => {

        searchInput.value = "";
        courseMessage.textContent = "";

        loadCourses();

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

    await loadCourses();

});
