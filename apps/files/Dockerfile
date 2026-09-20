# ---------- builder ----------
FROM node:24.15-alpine as builder
ARG port
# TODO скорее всего не нужен аргумент/переменная service
#ARG service
#ENV SERVICE=$service
ENV PORT=$port
USER node

WORKDIR /home/app
COPY --chown=node package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY --chown=node . .
RUN yarn build:files
RUN yarn install --frozen-lockfile --production


 #---------- runner ----------
FROM node:24.15-alpine AS runner
ARG port
ENV PORT=$port
USER node
WORKDIR /app

COPY --chown=node --from=builder /home/app/node_modules ./node_modules
COPY --chown=node --from=builder /home/app/dist/apps/files ./dist
COPY --chown=node --from=builder /home/app/package.json ./

EXPOSE ${PORT}
CMD node /app/dist/main.js



