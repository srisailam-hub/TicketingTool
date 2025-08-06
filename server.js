const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const EXCEL_FILE = 'tickets.xlsx';

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public')); // Serve index.html

// Read tickets from Excel
function readTicketsFromExcel() {
  if (!fs.existsSync(EXCEL_FILE)) return [];
  const workbook = XLSX.readFile(EXCEL_FILE);
  const sheet = workbook.Sheets['Tickets'];
  return XLSX.utils.sheet_to_json(sheet);
}

// Write tickets to Excel
function writeTicketsToExcel(tickets) {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(tickets);
  XLSX.utils.book_append_sheet(wb, ws, 'Tickets');
  XLSX.writeFile(wb, EXCEL_FILE);
}

// Routes
app.get('/api/tickets', (req, res) => {
  const tickets = readTicketsFromExcel();
  res.json(tickets);
});

app.post('/api/tickets', (req, res) => {
  const newTicket = req.body;
  const tickets = readTicketsFromExcel();
  tickets.push(newTicket);
  writeTicketsToExcel(tickets);
  res.json({ message: 'Ticket added' });
});

app.put('/api/tickets/:id', (req, res) => {
  const updatedTicket = req.body;
  let tickets = readTicketsFromExcel();
  const index = tickets.findIndex(t => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Not found' });
  tickets[index] = updatedTicket;
  writeTicketsToExcel(tickets);
  res.json({ message: 'Ticket updated' });
});

app.delete('/api/tickets/:id', (req, res) => {
  let tickets = readTicketsFromExcel();
  tickets = tickets.filter(t => t.id !== req.params.id);
  writeTicketsToExcel(tickets);
  res.json({ message: 'Ticket deleted' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
