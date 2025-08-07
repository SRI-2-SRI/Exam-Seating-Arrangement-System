// Initialize jsPDF
const { jsPDF } = window.jspdf;

// Sample student data
let sampleStudents = [];
const sampleSubjects = ['Math', 'Physics', 'Chemistry', 'Biology', 'History', 'English'];

// Initialize with sample data
function initializeSampleData() {
    sampleStudents = []; // Clear existing data
    const numStudents = document.getElementById('numStudents').value;
    
    for (let i = 1; i <= numStudents; i++) {
        sampleStudents.push({
            id: i,
            name: `Student ${i}`,
            rollNumber: `ROLL${1000 + i}`,
            subject: sampleSubjects[Math.floor(Math.random() * sampleSubjects.length)]
        });
    }
}

// Generate seating plan
function generateSeatingPlan() {
    initializeSampleData();
    
    const numRooms = parseInt(document.getElementById('numRooms').value);
    const seatsPerRow = parseInt(document.getElementById('seatsPerRow').value);
    const arrangementType = document.getElementById('arrangementType').value;
    
    const seatingPlanDiv = document.getElementById('seatingPlan');
    seatingPlanDiv.innerHTML = '';
    
    // Calculate students per room
    const studentsPerRoom = Math.ceil(sampleStudents.length / numRooms);
    
    // Arrange students based on selected method
    let arrangedStudents = [];
    if (arrangementType === 'sequential') {
        arrangedStudents = [...sampleStudents];
    } else if (arrangementType === 'random') {
        arrangedStudents = [...sampleStudents].sort(() => Math.random() - 0.5);
    } else if (arrangementType === 'bySubject') {
        arrangedStudents = [...sampleStudents].sort((a, b) => a.subject.localeCompare(b.subject));
    }
    
    // Create rooms and assign students
    for (let roomNum = 1; roomNum <= numRooms; roomNum++) {
        const roomDiv = document.createElement('div');
        roomDiv.className = 'room';
        roomDiv.innerHTML = `<h3>Room ${roomNum}</h3><div class="seats" id="room${roomNum}Seats"></div>`;
        seatingPlanDiv.appendChild(roomDiv);
        
        const roomSeatsDiv = document.getElementById(`room${roomNum}Seats`);
        const startIdx = (roomNum - 1) * studentsPerRoom;
        const endIdx = Math.min(startIdx + studentsPerRoom, arrangedStudents.length);
        
        let seatCounter = 0;
        
        for (let i = startIdx; i < endIdx; i++) {
            const student = arrangedStudents[i];
            const seatDiv = document.createElement('div');
            seatDiv.className = 'seat';
            
            seatDiv.innerHTML = `
                <div><strong>Seat ${seatCounter + 1}</strong></div>
                <div class="student-info">
                    <div>${student.rollNumber}</div>
                    <div>${student.name}</div>
                    ${arrangementType === 'bySubject' ? `<div>${student.subject}</div>` : ''}
                </div>
            `;
            
            roomSeatsDiv.appendChild(seatDiv);
            seatCounter++;
            
            // Add row break if needed
            if ((seatCounter % seatsPerRow) === 0 && i !== endIdx - 1) {
                roomSeatsDiv.appendChild(document.createElement('br'));
            }
        }
    }
}

// Export to PDF function
function exportToPDF() {
    const doc = new jsPDF();
    const arrangementType = document.getElementById('arrangementType').value;
    
    // Add title
    doc.setFontSize(18);
    doc.text('Exam Seating Arrangement', 14, 20);
    doc.setFontSize(12);
    doc.text(`Arrangement Type: ${arrangementType.charAt(0).toUpperCase() + arrangementType.slice(1)}`, 14, 30);
    
    let yPosition = 40;
    
    // Get all rooms
    const rooms = document.querySelectorAll('.room');
    
    rooms.forEach((room, roomIndex) => {
        const roomTitle = room.querySelector('h3').textContent;
        
        // Add room title
        doc.setFontSize(14);
        doc.text(roomTitle, 14, yPosition);
        yPosition += 10;
        
        // Prepare data for the table
        const seats = room.querySelectorAll('.seat');
        const tableData = [];
        
        seats.forEach(seat => {
            const seatNumber = seat.querySelector('strong').textContent;
            const studentInfo = seat.querySelector('.student-info').children;
            const rowData = [seatNumber];
            
            for (let i = 0; i < studentInfo.length; i++) {
                rowData.push(studentInfo[i].textContent);
            }
            
            tableData.push(rowData);
        });
        
        // Define table headers based on arrangement type
        const headers = ['Seat'];
        if (arrangementType === 'bySubject') {
            headers.push('Roll Number', 'Name', 'Subject');
        } else {
            headers.push('Roll Number', 'Name');
        }
        
        // Add table
        doc.autoTable({
            startY: yPosition,
            head: [headers],
            body: tableData,
            margin: { top: 10 },
            styles: { fontSize: 10 },
            headStyles: { fillColor: [41, 128, 185] }
        });
        
        // Update yPosition for next room
        yPosition = doc.lastAutoTable.finalY + 15;
        
        // Add new page if needed (except for last room)
        if (roomIndex < rooms.length - 1 && yPosition > 250) {
            doc.addPage();
            yPosition = 20;
        }
    });
    
    // Save the PDF
    doc.save('exam_seating_arrangement.pdf');
}

// Reset all function
function resetAll() {
    // Reset form inputs
    document.getElementById('numStudents').value = 50;
    document.getElementById('numRooms').value = 3;
    document.getElementById('seatsPerRow').value = 5;
    document.getElementById('arrangementType').value = 'sequential';
    
    // Clear seating plan
    document.getElementById('seatingPlan').innerHTML = '';
    
    // Clear student data
    sampleStudents = [];
}

// Initialize with a default seating plan when the page loads
window.onload = function() {
    generateSeatingPlan();
};