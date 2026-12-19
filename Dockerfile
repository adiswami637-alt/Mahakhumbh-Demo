FROM node:24-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS build
WORKDIR /app
ENV PORT=5000
ENV BASE_PATH=/
ARG VITE_CLERK_PUBLISHABLE_KEY
ARG VITE_SUPERADMIN_EMAIL
ENV VITE_CLERK_PUBLISHABLE_KEY=$VITE_CLERK_PUBLISHABLE_KEY
ENV VITE_SUPERADMIN_EMAIL=$VITE_SUPERADMIN_EMAIL
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY . .
RUN pnpm install --frozen-lockfile && pnpm run build

FROM base AS production
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
EXPOSE 5000
CMD ["pnpm", "--filter", "@workspace/api-server", "run", "start"]
