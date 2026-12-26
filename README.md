# ERToc Learning Portal — MVP demonstration

A content-neutral static prototype for the ERToc Study Library and Learning Portal.

## Run locally

Open `index.html` in a modern browser. No build step or package installation is required.

## Included

- Public landing page and navigation
- Study Library and sample publication reader
- Course catalogue, modules and lesson reader
- Sample multiple-choice learning check
- Browser-local lesson completion and student dashboard
- Demo content administration for adding sample publications and courses

## Important limitations

- All included material is fictional demonstration content, not approved Church teaching.
- The admin interface has no authentication or authorization. Do not enter real Church content or personal/student information.
- Data and progress are stored in the current browser's localStorage only; they are not shared between devices.
- There is no database, server-side API, account registration, or secure role enforcement yet.
- This is an MVP prototype, not ready for production use with real learners.

## Deployment

The project is a static site. Vercel can deploy it directly from the repository with no build command and the repository root as the output directory. The existing Vercel project can be connected to this GitHub repository to enable automatic production deployments on pushes to the configured production branch.

## Next development steps

1. Connect this repository to the existing Vercel project.
2. Add authentication and server-side authorization before enabling real admin access.
3. Introduce a database-backed content API when the Azure PostgreSQL environment is ready.
4. Replace browser-local demo storage with persistent, user-scoped records.
