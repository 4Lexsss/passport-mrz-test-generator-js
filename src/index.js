// Build valid TD1 / TD3 MRZ lines with ICAO 9303 check digits (for test data).
const W = [7, 3, 1];

export function checkDigit(text) {
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    let v;
    if (ch === "<") v = 0;
    else if (ch >= "0" && ch <= "9") v = ch.charCodeAt(0) - 48;
    else if (ch >= "A" && ch <= "Z") v = ch.charCodeAt(0) - 55;
    else throw new Error(`character not allowed in an MRZ field: '${ch}'`);
    total += v * W[i % 3];
  }
  return total % 10;
}

function norm(value) {
  const text = String(value ?? "").normalize("NFKD").toUpperCase().replace(/\p{M}/gu, "");
  return text.replace(/[^A-Z0-9]/g, "<");
}

const fit = (value, width) => norm(value).slice(0, width).padEnd(width, "<");

function name(surname, given, width) {
  const s = String(surname ?? "").trim().split(/\s+/).filter(Boolean).join("<");
  const g = String(given ?? "").trim().split(/\s+/).filter(Boolean).join("<");
  return fit(g ? s + "<<" + g : s, width);
}

function ymd(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ""));
  return m ? m[1].slice(2) + m[2] + m[3] : null;
}

function sexOf(v) {
  const c = String(v ?? "").toUpperCase().slice(0, 1);
  return c === "M" || c === "F" ? c : "<";
}

/** Returns { format, lines, text, errors }. `fields` uses ISO dates and plain (non MRZ) names. */
export function buildMrz(fields, fmt = "TD3") {
  const errors = [];
  const dob = ymd(fields.birth_date);
  const exp = ymd(fields.expiry_date);
  if (dob === null) errors.push("birth_date must be YYYY-MM-DD");
  if (exp === null) errors.push("expiry_date must be YYYY-MM-DD");
  let number = norm(fields.document_number);
  if (number.length > 9) errors.push("document_number is longer than 9 characters");
  if (fmt !== "TD1" && fmt !== "TD3") errors.push("format must be TD1 or TD3");
  if (errors.length) return { format: fmt, lines: null, text: null, errors };
  number = number.padEnd(9, "<");
  const docType = fit(fields.document_type || "P", 2);
  const country = fit(fields.issuing_country, 3);
  const nat = fit(fields.nationality || fields.issuing_country, 3);
  const sex = sexOf(fields.sex);
  const optional = norm(fields.optional_data);
  const dcd = checkDigit(dob);
  const ecd = checkDigit(exp);
  const ncd = checkDigit(number);
  let lines;
  if (fmt === "TD3") {
    const l1 = docType + country + name(fields.surname, fields.given_names, 39);
    const opt = optional.slice(0, 14).padEnd(14, "<");
    const ocd = optional ? String(checkDigit(opt)) : "0";
    const body = number + ncd + nat + dob + dcd + sex + exp + ecd + opt + ocd;
    const comp = checkDigit(body.slice(0, 10) + body.slice(13, 20) + body.slice(21, 43));
    lines = [l1, body + comp];
  } else {
    const opt1 = optional.slice(0, 15).padEnd(15, "<");
    const l1 = docType + country + number + ncd + opt1;
    const l2a = dob + dcd + sex + exp + ecd + nat;
    const opt2 = "<".repeat(11);
    const comp = checkDigit(l1.slice(5, 30) + l2a.slice(0, 7) + l2a.slice(8, 15) + opt2);
    lines = [l1, l2a + opt2 + comp, name(fields.surname, fields.given_names, 30)];
  }
  return { format: fmt, lines, text: lines.join("\n"), errors: [] };
}
