const http = require('http');
const url = require('url');

let students = [];

// Helper function to send response
const sendResponse = (res, statusCode, data) => {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
};

// Email validation
const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// Create server
const server = http.createServer((req, res) => {

    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    // POST /students
    if (method === 'POST' && path === '/students') {

        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            const data = JSON.parse(body);

            // Validation
            if (!data.name || !data.email || !data.course || !data.year) {
                return sendResponse(res, 400, {
                    success: false,
                    message: "All fields are required"
                });
            }

            if (!isValidEmail(data.email)) {
                return sendResponse(res, 400, {
                    success: false,
                    message: "Invalid email format"
                });
            }

            if (data.year < 1 || data.year > 4) {
                return sendResponse(res, 400, {
                    success: false,
                    message: "Year must be between 1 and 4"
                });
            }

            const newStudent = {
                id: Date.now().toString(),
                ...data
            };

            students.push(newStudent);

            sendResponse(res, 201, {
                success: true,
                data: newStudent
            });
        });
    }

    // GET /students
    else if (method === 'GET' && path === '/students') {
        sendResponse(res, 200, {
            success: true,
            data: students
        });
    }

    // PUT /students/:id
    else if (method === 'PUT' && path.startsWith('/students/')) {

        const id = path.split('/')[2];
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            const data = JSON.parse(body);

            const student = students.find(s => s.id === id);

            if (!student) {
                return sendResponse(res, 404, {
                    success: false,
                    message: "Student not found"
                });
            }

            if (data.email && !isValidEmail(data.email)) {
                return sendResponse(res, 400, {
                    success: false,
                    message: "Invalid email"
                });
            }

            Object.assign(student, data);

            sendResponse(res, 200, {
                success: true,
                data: student
            });
        });
    }

    // DELETE /students/:id
    else if (method === 'DELETE' && path.startsWith('/students/')) {

        const id = path.split('/')[2];
        const index = students.findIndex(s => s.id === id);

        if (index === -1) {
            return sendResponse(res, 404, {
                success: false,
                message: "Student not found"
            });
        }

        students.splice(index, 1);

        sendResponse(res, 200, {
            success: true,
            message: "Student deleted"
        });
    }

    // 404
    else {
        sendResponse(res, 404, {
            success: false,
            message: "Route not found"
        });
    }

});

server.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});


