import { supabaseClient } from "../src/supabaseClient.js";
document.addEventListener("DOMContentLoaded", async () => {

    // =====================================
    // GET HTML ELEMENTS
    // =====================================

    const departmentsTable = document.getElementById("departmentsTable");
    const recordCount = document.getElementById("recordCount");
    const departmentMessage = document.getElementById("departmentMessage");

    const searchInput = document.getElementById("searchInput");
    const searchButton = document.getElementById("searchButton");
    const refreshButton = document.getElementById("refreshButton");

    const showAddForm = document.getElementById("showAddForm");
    const addDepartmentForm = document.getElementById("addDepartmentForm");
    const departmentForm = document.getElementById("departmentForm");
    const departmentName = document.getElementById("departmentName");
    const cancelAddForm = document.getElementById("cancelAddForm");

    const editDepartmentForm = document.getElementById("editDepartmentForm");
    const updateDepartmentForm = document.getElementById("updateDepartmentForm");
    const editDepartmentId = document.getElementById("editDepartmentId");
    const editDepartmentName = document.getElementById("editDepartmentName");
    const cancelEditForm = document.getElementById("cancelEditForm");

    const logoutButton = document.getElementById("logoutButton");

    // =====================================
    // CHECK LOGIN SESSION
    // =====================================

    const { data: sessionData, error: sessionError } =
        await supabaseClient.auth.getSession();

    if (sessionError || !sessionData.session) {
        window.location.href = "index.html";
        return;
    }

    // =====================================
    // LOAD DEPARTMENTS
    // =====================================

    async function loadDepartments(search = "") {

        departmentsTable.innerHTML =
            '<tr><td colspan="4">Loading departments...</td></tr>';

        let query = supabaseClient
            .from("departments")
            .select("department_id, department_name, created_at")
            .order("department_id", { ascending: true });

        if (search.trim() !== "") {
            query = query.ilike(
                "department_name",
                `%${search.trim()}%`
            );
        }

        const { data: departments, error } = await query;

        if (error) {
            console.error("Load departments error:", error);

            departmentsTable.innerHTML =
                '<tr><td colspan="4">Unable to load departments.</td></tr>';

            recordCount.textContent = "Error loading records.";
            return;
        }

        departmentsTable.innerHTML = "";

        if (!departments || departments.length === 0) {
            departmentsTable.innerHTML =
                '<tr><td colspan="4">No departments found.</td></tr>';

            recordCount.textContent = "Showing 0 department records.";
            return;
        }

        departments.forEach(department => {

            const row = document.createElement("tr");

            const idCell = document.createElement("td");
            idCell.textContent = department.department_id;

            const nameCell = document.createElement("td");
            nameCell.textContent = department.department_name;

            const createdCell = document.createElement("td");
            createdCell.textContent = department.created_at
                ? new Date(department.created_at).toLocaleString()
                : "N/A";

            const actionCell = document.createElement("td");

            const buttonContainer = document.createElement("div");
            buttonContainer.className = "action-buttons";

            // EDIT BUTTON
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-button";
            editButton.type = "button";

            editButton.addEventListener("click", () => {

                editDepartmentId.value = department.department_id;
                editDepartmentName.value = department.department_name;

                editDepartmentForm.hidden = false;
                addDepartmentForm.hidden = true;

                editDepartmentForm.scrollIntoView({
                    behavior: "smooth"
                });
            });

            // DELETE BUTTON
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", async () => {

                const confirmed = confirm(
                    `Are you sure you want to delete "${department.department_name}"?`
                );

                if (!confirmed) return;

                const { error: deleteError } = await supabaseClient
                    .from("departments")
                    .delete()
                    .eq("department_id", department.department_id);

                if (deleteError) {
                    console.error("Delete department error:", deleteError);
                    alert("Unable to delete department: " + deleteError.message);
                    return;
                }

                alert("Department deleted successfully!");
                loadDepartments(searchInput.value);
            });

            buttonContainer.appendChild(editButton);
            buttonContainer.appendChild(deleteButton);

            actionCell.appendChild(buttonContainer);

            row.appendChild(idCell);
            row.appendChild(nameCell);
            row.appendChild(createdCell);
            row.appendChild(actionCell);

            departmentsTable.appendChild(row);
        });

        recordCount.textContent =
            `Showing ${departments.length} department records.`;
    }

    // =====================================
    // ADD DEPARTMENT
    // =====================================

    showAddForm.addEventListener("click", () => {

        addDepartmentForm.hidden = false;
        editDepartmentForm.hidden = true;

        departmentForm.reset();

        addDepartmentForm.scrollIntoView({
            behavior: "smooth"
        });
    });

    cancelAddForm.addEventListener("click", () => {
        addDepartmentForm.hidden = true;
        departmentForm.reset();
    });

    departmentForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const name = departmentName.value.trim();

        if (!name) {
            alert("Please enter a department name.");
            return;
        }

        const { error } = await supabaseClient
            .from("departments")
            .insert([
                {
                    department_name: name
                }
            ]);

        if (error) {
            console.error("Add department error:", error);
            alert("Unable to add department: " + error.message);
            return;
        }

        alert("Department added successfully!");

        departmentForm.reset();
        addDepartmentForm.hidden = true;

        loadDepartments(searchInput.value);
    });

    // =====================================
    // UPDATE DEPARTMENT
    // =====================================

    cancelEditForm.addEventListener("click", () => {
        editDepartmentForm.hidden = true;
        updateDepartmentForm.reset();
    });

    updateDepartmentForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const id = editDepartmentId.value;
        const name = editDepartmentName.value.trim();

        if (!name) {
            alert("Please enter a department name.");
            return;
        }

        const { error } = await supabaseClient
            .from("departments")
            .update({
                department_name: name
            })
            .eq("department_id", id);

        if (error) {
            console.error("Update department error:", error);
            alert("Unable to update department: " + error.message);
            return;
        }

        alert("Department updated successfully!");

        editDepartmentForm.hidden = true;
        updateDepartmentForm.reset();

        loadDepartments(searchInput.value);
    });

    // =====================================
    // SEARCH AND REFRESH
    // =====================================

    searchButton.addEventListener("click", () => {
        loadDepartments(searchInput.value);
    });

    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            loadDepartments(searchInput.value);
        }
    });

    refreshButton.addEventListener("click", () => {
        searchInput.value = "";
        loadDepartments();
    });

    // =====================================
    // LOGOUT
    // =====================================

    logoutButton.addEventListener("click", async () => {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert("Logout failed: " + error.message);
            return;
        }

        window.location.href = "logout.html";
    });

    // =====================================
    // INITIAL LOAD
    // =====================================

    await loadDepartments();

});
