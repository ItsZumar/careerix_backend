# Job API Endpoint Documentation

## Create Job Endpoint

### POST `/jobs`

Creates a new job posting. Requires authentication (JWT token).

#### Headers
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

#### Request Body Example

Based on your requirements, here's the request body:

```json
{
  "jobTitle": "Part-Time Customer Support Associate",
  "companyName": "Criliq XPO",
  "jobType": "Part-Time",
  "location": "Remote",
  "salaryRange": "PKR 20,000 – 30,000",
  "workSchedule": "Evenings (05:00 AM – 10:00 AM)"
}
```

#### Alternative with separate salary fields:

```json
{
  "jobTitle": "Part-Time Customer Support Associate",
  "companyName": "Criliq XPO",
  "jobType": "Part-Time",
  "location": "Remote",
  "salaryMin": 20000,
  "salaryMax": 30000,
  "salaryCurrency": "PKR",
  "workSchedule": "Evenings (05:00 AM – 10:00 AM)",
  "description": "We are looking for a part-time customer support associate to join our team.",
  "requirements": [
    "Excellent communication skills",
    "Previous customer service experience preferred",
    "Ability to work evening shifts"
  ],
  "responsibilities": [
    "Handle customer inquiries via phone and email",
    "Resolve customer issues and complaints",
    "Maintain customer records"
  ]
}
```

#### Response (Success - 201 Created)

```json
{
  "success": true,
  "message": "Job created successfully",
  "data": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "jobTitle": "Part-Time Customer Support Associate",
    "companyName": "Criliq XPO",
    "jobType": "Part-Time",
    "location": "Remote",
    "salaryRange": "PKR 20,000 – 30,000",
    "workSchedule": "Evenings (05:00 AM – 10:00 AM)",
    "isActive": true,
    "postedBy": "65a1b2c3d4e5f6g7h8i9j0k2",
    "createdAt": "2025-12-18T14:00:00.000Z",
    "updatedAt": "2025-12-18T14:00:00.000Z"
  }
}
```

#### Response (Error - 400 Bad Request)

```json
{
  "statusCode": 400,
  "message": ["Job title is required", "Company name is required"],
  "error": "Bad Request"
}
```

#### Response (Error - 401 Unauthorized)

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

## Get All Jobs

### GET `/jobs`

Retrieves all active jobs.

#### Response (200 OK)

```json
{
  "success": true,
  "data": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "jobTitle": "Part-Time Customer Support Associate",
      "companyName": "Criliq XPO",
      "jobType": "Part-Time",
      "location": "Remote",
      "salaryRange": "PKR 20,000 – 30,000",
      "workSchedule": "Evenings (05:00 AM – 10:00 AM)",
      "isActive": true,
      "createdAt": "2025-12-18T14:00:00.000Z",
      "updatedAt": "2025-12-18T14:00:00.000Z"
    }
  ]
}
```

## Get Job by ID

### GET `/jobs/:id`

Retrieves a specific job by ID.

#### Response (200 OK)

```json
{
  "success": true,
  "data": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "jobTitle": "Part-Time Customer Support Associate",
    "companyName": "Criliq XPO",
    "jobType": "Part-Time",
    "location": "Remote",
    "salaryRange": "PKR 20,000 – 30,000",
    "workSchedule": "Evenings (05:00 AM – 10:00 AM)",
    "isActive": true,
    "createdAt": "2025-12-18T14:00:00.000Z",
    "updatedAt": "2025-12-18T14:00:00.000Z"
  }
}
```

## Field Descriptions

### Required Fields
- `jobTitle` (string): The title of the job position
- `companyName` (string): Name of the company posting the job
- `jobType` (enum): One of: "Full-Time", "Part-Time", "Contract", "Internship", "Freelance"
- `location` (string): Job location (e.g., "Remote", "New York, NY")

### Optional Fields
- `salaryMin` (number): Minimum salary amount
- `salaryMax` (number): Maximum salary amount
- `salaryCurrency` (string): Currency code (e.g., "PKR", "USD", "EUR")
- `salaryRange` (string): Salary range as a string (e.g., "PKR 20,000 – 30,000")
- `workSchedule` (string): Work schedule description
- `description` (string): Detailed job description
- `requirements` (string[]): Array of job requirements
- `responsibilities` (string[]): Array of job responsibilities
- `isActive` (boolean): Whether the job is active (default: true)

## Testing with cURL

### Create Job

```bash
curl -X POST http://localhost:3000/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "jobTitle": "Part-Time Customer Support Associate",
    "companyName": "Criliq XPO",
    "jobType": "Part-Time",
    "location": "Remote",
    "salaryRange": "PKR 20,000 – 30,000",
    "workSchedule": "Evenings (05:00 AM – 10:00 AM)"
  }'
```

### Get All Jobs

```bash
curl http://localhost:3000/jobs
```

### Get Job by ID

```bash
curl http://localhost:3000/jobs/JOB_ID
```

## Testing with Postman

1. **Create Job**:
   - Method: POST
   - URL: `http://localhost:3000/jobs`
   - Headers:
     - `Authorization: Bearer YOUR_JWT_TOKEN`
     - `Content-Type: application/json`
   - Body (raw JSON):
     ```json
     {
       "jobTitle": "Part-Time Customer Support Associate",
       "companyName": "Criliq XPO",
       "jobType": "Part-Time",
       "location": "Remote",
       "salaryRange": "PKR 20,000 – 30,000",
       "workSchedule": "Evenings (05:00 AM – 10:00 AM)"
     }
     ```

2. **Get All Jobs**:
   - Method: GET
   - URL: `http://localhost:3000/jobs`

3. **Get Job by ID**:
   - Method: GET
   - URL: `http://localhost:3000/jobs/{jobId}`

## Notes

- The endpoint requires JWT authentication. Make sure to include a valid JWT token in the Authorization header.
- The `postedBy` field is automatically set from the authenticated user's ID.
- Jobs are sorted by creation date (newest first) when fetching all jobs.
- Only active jobs (`isActive: true`) are returned when fetching all jobs.

