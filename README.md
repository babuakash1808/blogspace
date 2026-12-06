# BlogSpace — Full-Stack Blogging Platform with Comments

BlogSpace is a full-stack content publishing and discussion platform built with **Node.js, Express, MongoDB, Mongoose, and Vanilla JavaScript**.

## Key Features
- **Secure Authentication:** Registration and login powered by `bcryptjs` password hashing and `JWT` stored in `HTTP-only` cookies with `SameSite=Strict` and `X-Requested-With` CSRF protection.
- **Full Blog CRUD:** Authenticated authors can write articles with live preview, categorize content, attach featured images, and edit or delete their own posts.
- **Cascading Data Integrity:** Deleting a blog post automatically removes all associated comments in MongoDB.
- **Interactive Comments:** Authenticated users can post, inline-edit, and delete their own comments on any article.
- **Search, Filter & Pagination:** Explore feed supports keyword search, category filtering, and paginated `Load More` fetching.
- **XSS Prevention:** All user-generated titles, article content, and comments are rendered exclusively via safe DOM APIs (`textContent`).

## Setup & Execution (Windows PowerShell)

1. **Create Folders & Save Files:**
   ```powershell
   mkdir BlogSpace\backend\config, BlogSpace\backend\controllers, BlogSpace\backend\middleware, BlogSpace\backend\models, BlogSpace\backend\routes
   mkdir BlogSpace\frontend\css, BlogSpace\frontend\js, BlogSpace\frontend\assets
   cd BlogSpace\backend