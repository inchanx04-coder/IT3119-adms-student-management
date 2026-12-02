
document.addEventListener("DOMContentLoaded", async () => {
    const studentCount = document.getElementById("studentCount");
    const courseCount = document.getElementById("courseCount");
    const departmentCount = document.getElementById("departmentCount");
    const logoutButton = document.getElementById("logoutButton");

    try {
        // Check Supabase initialization
        if (typeof supabaseClient === "undefined") {
            throw new Error("Supabase client is not initialized. Check js/supabase.js.");
        }

        // Check login session
        const { data, error } = await supabaseClient.auth.getSession();

        if (error) throw error;

        if (!data.session) {
            window.location.href = "index.html";
            return;
        }

        // Get student count
        const students = await supabaseClient
            .from("students")
            .select("*", { count: "exact", head: true });

        if (students.error) throw students.error;

        // Get course count
        const courses = await supabaseClient
            .from("courses")
            .select("*", { count: "exact", head: true });

        if (courses.error) throw courses.error;

        // Get department count
        const departments = await supabaseClient
            .from("departments")
            .select("*", { count: "exact", head: true });

        if (departments.error) throw departments.error;

        // Display totals
        studentCount.textContent = students.count ?? 0;
        courseCount.textContent = courses.count ?? 0;
        departmentCount.textContent = departments.count ?? 0;

    } catch (error) {
        console.error("Dashboard error:", error);

        studentCount.textContent = "Error";
        courseCount.textContent = "Error";
        departmentCount.textContent = "Error";
    }

    // Logout
    if (logoutButton) {
        logoutButton.addEventListener("click", async () => {
            const { error } = await supabaseClient.auth.signOut();

            if (error) {
                alert(error.message);
                return;
            }

            window.location.href = "index.html";
        });
    }
});
