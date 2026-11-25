#!/usr/bin/env python3
"""
Builds api-issues.js (the status-code -> explanation lookup used by the Issues tab)
from the Array OpenAPI specs, Postman collections, and the credit report docs page.

Usage:
    python3 tools/build-api-issues.py [SOURCE_DIR] [OUTPUT_FILE]

SOURCE_DIR defaults to ~/Downloads, OUTPUT_FILE to ./api-issues.js
"""
import glob
import json
import os
import re
import sys

SRC = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else '~/Downloads')
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', 'api-issues.js')

# One OpenAPI file per product family. The family id is what index.html uses to
# map components -> APIs (COMPONENT_API_FAMILIES).
FAMILIES = [
    ('user', 'User', 'user-oai.json'),
    ('verification', 'Customer Verification', 'customer-verification-oai.json'),
    ('enrollment', 'Product and Plan Enrollment', 'product-and-plan-enrollment-oai.json'),
    ('reports', 'Credit Reports', 'credit-reports-oai.json'),
    ('management', 'Credit Management', 'credit-management-oai.json'),
    ('alerts', 'Alerts', 'alerts-oai.json'),
    ('idp', 'Identity Protect', 'identity-protect-oai.json'),
    ('neighborhood', 'Neighborhood Watch', 'neighborhood-watch-oai.json'),
    ('offers', 'Offers Engine', 'offers-engine-oai.json'),
    ('payment', 'Payment Accounts', 'credit-card-oai.json'),
]

# Descriptions that carry no information; fall back to Postman, then overrides.
GENERIC = {
    '', 'ok', 'bad request', 'unauthorized', 'forbidden', 'not found', 'not acceptable',
    'unprocessable entity (webdav)', '201', '404', '409', '422',
}

# Successful responses aren't "issues" - leave them out of the lookup.
SKIP_CODES = {'200', '201'}

ORDER_TEXT = {
    '400': "The `userId` request property is missing or invalid, or `productCode` is invalid.",
    '401': "The customer's identity hasn't been verified.",
    '403': "The API authentication token is missing or invalid.",
    '404': "The resource specified by the URL doesn't exist.",
    '406': "The customer doesn't have permission to order the product given by `productCode`.",
    '422': "The customer is missing essential identifying information.",
}

# Hand-written text where the specs are blank/generic or too long to show inline.
# Entries marked (inferred) are not stated in the spec - review them against docs.array.com.
OVERRIDES = {
    # Retrieve a Credit Report - wording taken from the latest docs page (get_api-report-v2.md)
    ('GET', '/api/report/v2/', '202'): "Report is still being generated. Repeat the call with the same `reportKey` and `displayToken` until it returns `200` or `204`.",
    ('GET', '/api/report/v2/', '204'): "The report couldn't be generated. Check the `x-array-*-error` and `x-array-*-report-status` response headers to see which bureau failed and why.",
    ('GET', '/api/report/v2/', '400'): "`reportKey` or `displayToken` is missing, isn't a valid UUID, or doesn't identify a report.",
    ('GET', '/api/report/v2/', '401'): "The `displayToken` has expired, or the request's IP address or user agent differs from the request that first used it. Call Regenerate a Display Token for a new one.",
    ('GET', '/api/report/v2/', '412'): "The `content-type` header value is invalid.",

    # Order a Virtual Credit Report - spec only has HTTP reason phrases; same rules as Order a Credit Report
    **{('POST', '/api/report/v2/virtual', c): t for c, t in ORDER_TEXT.items()},

    # Simulate Credit Score - spec only has HTTP reason phrases (inferred)
    ('POST', '/api/report/v2/score-simulator', '400'): "The request body is missing a required property or contains an invalid value.",
    ('POST', '/api/report/v2/score-simulator', '401'): "The customer's identity hasn't been verified, or you're not authorized to call this operation.",
    ('POST', '/api/report/v2/score-simulator', '403'): "The API authentication token (`x-array-user-token` or `x-array-server-token`) is missing or invalid.",
    ('POST', '/api/report/v2/score-simulator', '404'): "The resource specified by the URL doesn't exist, or `userId` doesn't identify a User object.",

    # Identity Protect monitors (inferred)
    ('POST', '/api/monitoring/v2/idp', '404'): "`userId` doesn't identify an existing User object.",
    ('GET', '/api/monitoring/v2/idp', '404'): "`userId` doesn't identify an existing User object, or the customer has no monitors.",

    # Enroll a Customer in an Array Product (inferred)
    ('POST', '/api/monitoring/v2/', '404'): "The user or the `enrollmentCode` couldn't be found.",
    ('POST', '/api/monitoring/v2/', '409'): "Enrollment conflict - the customer can't be enrolled in this product in their current state.",
    ('POST', '/api/monitoring/v2/', '422'): "The customer is missing identifying information required to enroll in this product.",

    # Customer Verification - spec text is long
    ('POST', '/api/authenticate/v2', '202'): "SMFA only: the customer hasn't clicked the verification link yet. Repeat the call until they do (`200`) or it fails.",
    ('POST', '/api/authenticate/v2', '206'): "More questions are needed. Submit the KBA answers or the one-time passcode by calling this operation again.",
    ('POST', '/api/authenticate/v2', '400'): "Missing required field, non-numeric question/answer IDs, expired SMFA link, or another verification problem. Re-initiate verification.",
    ('POST', '/api/authenticate/v2', '401'): "The verification process failed. Re-initiate verification.",
}

SENTENCE_LIMIT = 260


def clean(text):
    text = text or ''
    text = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', text)      # [text](url) -> text
    text = re.sub(r'\*\*(WARNING|IMPORTANT)\*\*', r'Note:', text)
    text = re.sub(r'\*\*([^*]+)\*\*', r'\1', text)            # **bold**
    text = re.sub(r'(?<![\w*])\*([^*\n]+)\*(?![\w*])', r'\1', text)  # *italic*
    text = re.sub(r'(?<![\w`])_([^_\n]+)_(?![\w`])', r'\1', text)    # _italic_
    text = re.sub(r'<[^>]+>', '', text)                        # stray html
    text = re.sub(r'\s*See [^.]*? for details\.', '', text)    # dangling doc cross-references
    text = re.sub(r'\s+', ' ', text).strip()
    return text


def is_plain_success(text):
    return bool(re.match(r'^the operation was successful\.?$', clean(text), re.I))


def shorten(text, limit=SENTENCE_LIMIT):
    text = clean(text)
    if len(text) <= limit:
        return text
    parts = re.split(r'(?<=[.!?])\s+(?=[A-Z`])', text)
    out = ''
    for part in parts:
        candidate = (out + ' ' + part).strip()
        if len(candidate) > limit and out:
            break
        out = candidate
    return out if len(out) <= limit + 80 else out[:limit].rstrip() + '...'


def norm_path(path):
    path = re.sub(r'^https?://[^/]+', '', path).split('?')[0]
    path = re.sub(r':(\w+)', r'{\1}', path)  # postman :id -> {id}
    return path


def walk(items, out):
    for item in items:
        if 'item' in item:
            walk(item['item'], out)
        else:
            out.append(item)


def postman_path(item):
    url = item['request']['url']
    if isinstance(url, str):
        return norm_path(url)
    return norm_path('/' + '/'.join(url.get('path', [])))


def load_postman():
    table = {}
    for f in sorted(glob.glob(os.path.join(SRC, '*.postman_collection.json'))):
        base = os.path.basename(f)
        if base.startswith('Array API') or base.startswith('Array+'):
            continue  # unrelated/legacy collections
        data = json.load(open(f))
        items = []
        walk(data['item'], items)
        for item in items:
            key = (item['request']['method'].upper(), postman_path(item))
            for resp in item.get('response', []):
                code = str(resp.get('code'))
                name = (resp.get('name') or '').strip()
                if name.lower() in GENERIC:
                    continue
                table.setdefault(key, {}).setdefault(code, name)
    return table


def main():
    postman = load_postman()
    families = []
    seen = set()
    stats = {'oai': 0, 'postman': 0, 'override': 0, 'missing': []}

    for fid, label, filename in FAMILIES:
        spec = json.load(open(os.path.join(SRC, filename)))
        endpoints = []
        for path, ops in spec['paths'].items():
            for method, op in ops.items():
                if not isinstance(op, dict) or 'responses' not in op:
                    continue
                method = method.upper()
                key = (method, path)
                seen.add(key)
                codes = {}
                for code, resp in op['responses'].items():
                    if code in SKIP_CODES:
                        continue
                    desc = (resp.get('description') or '').strip()
                    if is_plain_success(desc):
                        continue
                    override = OVERRIDES.get((method, path, code))
                    if override:
                        codes[code] = override
                        stats['override'] += 1
                    elif clean(desc).lower() not in GENERIC:
                        codes[code] = shorten(desc)
                        stats['oai'] += 1
                    elif postman.get(key, {}).get(code):
                        codes[code] = shorten(postman[key][code])
                        stats['postman'] += 1
                    else:
                        stats['missing'].append(f'{method} {path} {code}')
                # Overrides may add codes the spec doesn't list at all
                for (m, p, c), text in OVERRIDES.items():
                    if (m, p) == key and c not in codes and c not in SKIP_CODES:
                        codes[c] = text
                        stats['override'] += 1
                endpoints.append({
                    'method': method,
                    'path': path,
                    'name': op.get('summary') or f'{method} {path}',
                    'codes': dict(sorted(codes.items())),
                })
        families.append({'id': fid, 'label': label, 'endpoints': endpoints})

    # Cross-check against the Foundation spec so nothing is silently dropped.
    foundation = json.load(open(os.path.join(SRC, 'array-foundation-oai.json')))
    foundation_keys = {
        (m.upper(), p)
        for p, ops in foundation['paths'].items()
        for m, op in ops.items()
        if isinstance(op, dict) and 'responses' in op
    }
    for m, p in sorted(foundation_keys - seen):
        print(f'WARNING: in Array Foundation spec but not in any family file: {m} {p}')

    bureau = parse_bureau_docs()

    payload = {'families': families, 'bureau': bureau}
    with open(OUT, 'w') as fh:
        fh.write('/* Generated by tools/build-api-issues.py - do not edit by hand.\n')
        fh.write(' * Sources: Array OpenAPI specs, Postman collections, "Retrieve a Credit Report" docs. */\n')
        fh.write('window.ARRAY_API_ISSUES = ')
        json.dump(payload, fh, indent=1, ensure_ascii=False)
        fh.write(';\n')

    n_endpoints = sum(len(f['endpoints']) for f in families)
    print(f'{n_endpoints} endpoints across {len(families)} families -> {os.path.normpath(OUT)}')
    print(f"codes: {stats['oai']} from OpenAPI, {stats['postman']} from Postman, {stats['override']} overrides")
    for item in stats['missing']:
        print('MISSING description:', item)


def parse_bureau_docs():
    """Pull bureau error / report status tables from the Retrieve a Credit Report docs page."""
    path = os.path.join(SRC, 'get_api-report-v2.md')
    errors, statuses = {}, {}
    if os.path.exists(path):
        for line in open(path):
            m = re.match(r'^\|\s*`(\d{4})`\s*\|\s*(.+?)\s*\|\s*$', line)
            if m and m.group(1) != '0000':
                errors[m.group(1)] = shorten(m.group(2), 200)
                continue
            m = re.match(r'^\|\s*`(\w+)`\s*\|\s*(.+?)\s*\|\s*$', line)
            if m and not m.group(1).isdigit() and re.match(r'^[A-Z][A-Za-z]+$', m.group(1)):
                statuses[m.group(1)] = shorten(m.group(2), 200)
    if not errors or not statuses:
        print('WARNING: could not parse bureau error/status tables from get_api-report-v2.md')
    return {
        'bureaus': {'tui': 'TransUnion', 'exp': 'Experian', 'efx': 'Equifax'},
        'errorHeader': 'x-array-{b}-error',
        'statusHeader': 'x-array-{b}-report-status',
        'errors': errors,
        'reportStatus': statuses,
    }


if __name__ == '__main__':
    main()
