# Deploy OzaBay on a Proxmox VPS

This setup runs the frontend, backend, and Caddy in Docker Compose, using MongoDB Atlas for the database. Caddy obtains and renews HTTPS certificates automatically.

## Before starting

- Create a Linux VM on Proxmox and install Docker Engine plus the Docker Compose plugin.
- Point the domain's DNS A record to the VM's public IP. If using IPv6, configure its AAAA record too.
- Allow inbound TCP ports 80 and 443 through Proxmox, the VM firewall, and any provider firewall. UDP 443 is optional for HTTP/3.
- Ensure the VM has persistent disk space for the container images and Caddy certificates.
- Create a MongoDB Atlas database user and allow the VM's public egress IP in Atlas Network Access.

## Configure and start

From the project root on the VM:

```sh
cp .env.example .env
chmod 600 .env
openssl rand -hex 32
```

Edit `.env`. Set `SITE_DOMAIN`, `ACME_EMAIL` (Caddy's certificate account contact), and `FRONTEND_URL` to your real domain. Generate a random value for `JWT_SECRET`. `JWT_REFRESH_SECRET` is optional; if omitted, the backend uses `JWT_SECRET` for refresh tokens. Set `MONGO_URI` to the Atlas connection URI and URL-encode any special characters in the database user's password. Fill all four Google OAuth/Gmail values because the backend requires them at startup. Payment and admin values are optional until those features are needed.

Start the services:

```sh
docker compose up -d --build
docker compose ps
docker compose logs -f backend caddy
```

Open `https://<SITE_DOMAIN>` after DNS has propagated. Caddy will request a certificate; issuance fails until DNS resolves to this VM and ports 80/443 are reachable.

## Operations

Update from the project root with `git pull` followed by `docker compose up -d --build`.

Back up the Atlas database regularly using Atlas backups or `mongodump`. Keep `.env` out of source control and backups that are shared without encryption. To stop the stack, run `docker compose down`; do not add `-v` unless you intend to delete the Caddy certificate volumes.

The legacy `/uploads/vendor-products` directory is not copied into the backend image. New product media uses MongoDB GridFS. If you need old disk-based uploads, copy them to persistent storage and mount that directory into the backend before deployment.

## Google and Razorpay settings

Add `https://<SITE_DOMAIN>` to the Google OAuth client's authorized JavaScript origins. Configure the Razorpay webhook URL as `https://<SITE_DOMAIN>/api/orders/razorpay/webhook` and use the same webhook secret in `.env`. Set live Razorpay keys only when the account and checkout flow are ready for live payments.
