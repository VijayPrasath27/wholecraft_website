# Wholecraft

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.6.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.


## npm exec --yes --package=node@24.15.0 -- npm start

## Admin portal preview

The admin portal is available at `/admin/login` and `/admin/dashboard`. Blog posts, categories, and tags use Supabase Auth and database access. Public readers can browse published posts at `/blog` and `/blog/:slug`. Blog cover images upload to the public Supabase Storage bucket `blog-images`; the bucket should allow public reads and restrict uploads to authenticated administrators. Dashboard metrics and the project, message, media, and settings screens remain clearly labeled preview UI until their data integrations are implemented.

Start the app with:

```bash
npm exec --yes --package=node@24.15.0 -- npm start
```

## Supabase environment

For local development, create a root `.env` file using `.env.example` as a template. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`; never put a Supabase service-role/secret key in frontend configuration. The npm start, test, and build scripts generate ignored Angular environment files from these values (or from matching process environment variables).

For Vercel, add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the project environment-variable settings. Vercel uses `npm run build`, outputs `dist/wholecraft/browser`, and rewrites app routes to `index.html`.
