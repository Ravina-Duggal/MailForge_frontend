function splitDelimitedRow(line, delimiter) {
  const cells = [];
  let currentCell = "";
  let insideQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];

    if (character === "\"") {
      insideQuotes = !insideQuotes;
      continue;
    }

    if (character === delimiter && !insideQuotes) {
      cells.push(currentCell.trim());
      currentCell = "";
      continue;
    }

    currentCell += character;
  }

  cells.push(currentCell.trim());
  return cells;
}

function mapHeaders(headers) {
  return headers.map((header) => header.trim().toLowerCase());
}

function buildRecipient(row, headers) {
  const recipient = {
    name: "",
    email: "",
    title: "",
    company: ""
  };

  headers.forEach((header, index) => {
    const value = row[index] || "";

    if (header.includes("name")) {
      recipient.name = value;
    }

    if (header.includes("email") || header === "mail") {
      recipient.email = value.toLowerCase();
    }

    if (header.includes("title")) {
      recipient.title = value;
    }

    if (header.includes("company")) {
      recipient.company = value;
    }
  });

  return recipient.email ? recipient : null;
}

export function parseDelimitedText(input) {
  const rawText = String(input || "").trim();

  if (!rawText) {
    return [];
  }

  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return [];
  }

  const delimiter = lines[0].includes("\t") ? "\t" : ",";
  const firstRowCells = splitDelimitedRow(lines[0], delimiter);
  const firstRowHeaders = mapHeaders(firstRowCells);

  // Auto-detect: if first row contains an email address, treat it as data (no header)
  const hasEmailInFirstRow = firstRowCells.some((cell) => cell.includes("@") && cell.includes("."));

  let headers;
  let dataLines;

  if (hasEmailInFirstRow) {
    // No header row — use default column order: name, email, title, company
    headers = ["name", "email", "title", "company"];
    dataLines = lines;
  } else {
    // First row is headers
    headers = firstRowHeaders;
    dataLines = lines.slice(1);
  }

  return dataLines
    .map((line) => buildRecipient(splitDelimitedRow(line, delimiter), headers))
    .filter(Boolean);
}

export function parseManualRecipients(input) {
  return String(input || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name = "", email = "", title = "", company = ""] = line.split(",").map((item) => item.trim());
      return {
        name,
        email: email.toLowerCase(),
        title,
        company
      };
    })
    .filter((recipient) => recipient.email);
}

