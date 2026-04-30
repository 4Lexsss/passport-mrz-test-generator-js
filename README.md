# MRZ test data generator

Build MRZ lines with correct check digits from plain fields, so you can test an ID verification flow without a real passport.

## The problem

Testing a KYC integration with real passports is a privacy problem, and hand-typed MRZ lines fail on the check digits. This builds well-formed lines from a few fields. The output is for test fixtures only. It is not a document and it is not meant to look like one.

## Example

```js
import { buildMrz } from "./src/index.js";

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
```

Result:

```json
{
  "format": "TD3",
  "lines": [
    "P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<",
    "L898902C36UTO7408122F1204159ZE184226B<<<<<10"
  ],
  "text": "P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<\nL898902C36UTO7408122F1204159ZE184226B<<<<<10",
  "errors": []
}
```

Or from the command line:

```bash
node bin/cli.js '{"document_type":"P","issuing_country":"UTO","surname":"Eriksson","given_names":"Anna Maria","document_number":"L898902C3","nationality":"UTO","birth_date":"1974-08-12","sex":"F","expiry_date":"2012-04-15","optional_data":"ZE184226B"}' 'TD3'
```

## Try it

Needs Node 18 or newer, no dependencies. From the repository folder:

```bash
cd passport-mrz-test-generator-js
npm test
```

## API

- `checkDigit(text)`
- `buildMrz(fields, fmt = "TD3")` - Returns { format, lines, text, errors }. `fields` uses ISO dates and plain (non MRZ) names.

## Under the hood

- Upper-cases the fields, strips accents and replaces anything outside A-Z and 0-9 with the filler character.
- Pads and truncates every field to its fixed width, then computes the 7-3-1 check digits and the composite digit.
- Writes TD3 (passport, 2 x 44) or TD1 (ID card, 3 x 30). An empty optional field gets a 0 check digit.
- Dates go in as ISO (YYYY-MM-DD) and come out as YYMMDD.

## Known limits

- Test data only. Use the UTO country code from the ICAO examples (or another code you control) and made-up names.
- TD2 and visa layouts are not generated.
- Document numbers longer than 9 characters are rejected instead of being folded into the optional field.

## Development

The shared test cases live in `test/cases.json` and run with plain `node --test`. The same cases are used by the Python, Node and browser versions of this tool, so the three stay in step.

## Related tools

To read real documents instead of generating fixtures, FaceOnLive's ID document recognition SDK extracts MRZ, barcode and printed fields on-premise.

[FaceOnLive](https://faceonlive.com) · [GitHub](https://github.com/FaceOnLive)

## License

MIT, see [LICENSE](LICENSE).
