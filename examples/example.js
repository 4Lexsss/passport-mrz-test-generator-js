import { buildMrz } from "../src/index.js";

const result = buildMrz(
  {
    "document_type": "P",
    "issuing_country": "UTO",
    "surname": "Eriksson",
    "given_names": "Anna Maria",
    "document_number": "L898902C3",
    "nationality": "UTO",
    "birth_date": "1974-08-12",
    "sex": "F",
    "expiry_date": "2012-04-15",
    "optional_data": "ZE184226B"
  },
  "TD3",
);
console.log(result);
