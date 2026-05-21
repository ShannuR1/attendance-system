function switchTab(tab) {
    document.getElementById("check-tab").classList.toggle("active", tab === "check");
    document.getElementById("records-tab").classList.toggle("active", tab === "records");
    document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
    event.target.classList.add("active");
    
    if (tab === "records") {
        loadRecords();
    }
}

function checkAttendance() {
    let name = document.getElementById("name").value.trim();
    let subject = document.getElementById("subject").value.trim();
    let total = Number(document.getElementById("total").value);
    let attended = Number(document.getElementById("attended").value);
    let result = document.getElementById("result");

    if (!name) {
        result.innerHTML = "❌ Please enter a student name";
        result.style.color = "red";
        return;
    }

    if (!subject) {
        result.innerHTML = "❌ Please enter a subject name";
        result.style.color = "red";
        return;
    }

    if (isNaN(total) || isNaN(attended) || total <= 0 || attended < 0 || attended > total) {
        result.innerHTML = "❌ Invalid input - Please enter valid numbers";
        result.style.color = "red";
        return;
    }

    let percentage = (attended / total) * 100;
    let stage = "";
    let color = "";

    if (percentage >= 75) {
        stage = "✅ Eligible (Good Attendance)";
        color = "lightgreen";
    } 
    else if (percentage >= 60) {
        stage = "⚠️ Average Attendance";
        color = "yellow";
    } 
    else if (percentage >= 40) {
        stage = "❌ Poor Attendance";
        color = "orange";
    } 
    else {
        stage = "🚫 Not Eligible for Exam";
        color = "red";
    }

    result.style.color = color;
    result.innerHTML = `
        <div class="result-content">
            Student: <b>${name}</b><br>
            Subject: <b>${subject}</b><br>
            Attendance: ${percentage.toFixed(2)}%<br>
            Status: <b>${stage}</b><br>
            <button class="save-btn" onclick="saveRecord('${name}', '${subject}', ${total}, ${attended}, ${percentage.toFixed(2)})">💾 Save Record</button>
        </div>
    `;
}

function saveRecord(name, subject, total, attended, percentage) {
    let records = JSON.parse(localStorage.getItem("attendanceRecords")) || [];
    
    let record = {
        id: Date.now(),
        name: name,
        subject: subject,
        total: total,
        attended: attended,
        percentage: parseFloat(percentage),
        date: new Date().toLocaleDateString()
    };
    
    records.push(record);
    localStorage.setItem("attendanceRecords", JSON.stringify(records));
    
    let result = document.getElementById("result");
    result.innerHTML += "<div style='margin-top: 10px; color: green;'>✅ Record saved successfully!</div>";
}

function populateSubjectFilter() {
    let records = JSON.parse(localStorage.getItem("attendanceRecords")) || [];
    let subjects = [...new Set(records.map(r => r.subject))].sort();
    
    let select = document.getElementById("subject-filter");
    let currentValue = select.value;
    
    select.innerHTML = '<option value="">All Subjects</option>';
    subjects.forEach(subject => {
        let option = document.createElement("option");
        option.value = subject;
        option.textContent = subject;
        select.appendChild(option);
    });
    
    select.value = currentValue;
}

function loadRecords() {
    let records = JSON.parse(localStorage.getItem("attendanceRecords")) || [];
    let selectedSubject = document.getElementById("subject-filter").value;
    
    if (selectedSubject) {
        records = records.filter(r => r.subject === selectedSubject);
    }
    
    let recordsList = document.getElementById("records-list");
    let noRecords = document.getElementById("no-records");
    
    populateSubjectFilter();
    
    if (records.length === 0) {
        recordsList.innerHTML = "";
        noRecords.style.display = "block";
        return;
    }
    
    noRecords.style.display = "none";
    recordsList.innerHTML = `
        <table class="records-table">
            <thead>
                <tr>
                    <th>Student Name</th>
                    <th>Subject</th>
                    <th>Attended/Total</th>
                    <th>Percentage</th>
                    <th>Date</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${records.map(record => `
                    <tr>
                        <td>${record.name}</td>
                        <td>${record.subject}</td>
                        <td>${record.attended}/${record.total}</td>
                        <td><strong>${record.percentage.toFixed(2)}%</strong></td>
                        <td>${record.date}</td>
                        <td>
                            <button class="edit-btn" onclick="editRecord(${record.id})">✏️ Edit</button>
                            <button class="delete-btn" onclick="deleteRecord(${record.id})">🗑️ Delete</button>
                        </td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

function editRecord(id) {
    let records = JSON.parse(localStorage.getItem("attendanceRecords")) || [];
    let record = records.find(r => r.id === id);
    
    if (!record) return;
    
    let newAttended = prompt("Enter classes attended:", record.attended);
    if (newAttended === null) return;
    
    newAttended = Number(newAttended);
    if (isNaN(newAttended) || newAttended < 0 || newAttended > record.total) {
        alert("Invalid input");
        return;
    }
    
    record.attended = newAttended;
    record.percentage = (newAttended / record.total) * 100;
    
    localStorage.setItem("attendanceRecords", JSON.stringify(records));
    loadRecords();
}

function deleteRecord(id) {
    if (confirm("Are you sure you want to delete this record?")) {
        let records = JSON.parse(localStorage.getItem("attendanceRecords")) || [];
        records = records.filter(r => r.id !== id);
        localStorage.setItem("attendanceRecords", JSON.stringify(records));
        loadRecords();
    }
}

function clearAllRecords() {
    if (confirm("Are you sure you want to delete ALL records? This cannot be undone.")) {
        localStorage.removeItem("attendanceRecords");
        loadRecords();
    }
}

function exportRecords() {
    let records = JSON.parse(localStorage.getItem("attendanceRecords")) || [];
    let selectedSubject = document.getElementById("subject-filter").value;
    
    if (selectedSubject) {
        records = records.filter(r => r.subject === selectedSubject);
    }
    
    if (records.length === 0) {
        alert("No records to export");
        return;
    }
    
    let csv = "Student Name,Subject,Attended,Total,Percentage,Date\n";
    records.forEach(record => {
        csv += `"${record.name}","${record.subject}",${record.attended},${record.total},${record.percentage.toFixed(2)}%,${record.date}\n`;
    });
    
    let blob = new Blob([csv], { type: "text/csv" });
    let url = window.URL.createObjectURL(blob);
    let a = document.createElement("a");
    a.href = url;
    a.download = `attendance_records_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}
