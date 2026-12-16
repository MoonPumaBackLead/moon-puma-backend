# ---------- builder ----------
FROM node:24.15-alpine as builder
#FROM node:24.15-alpine
ARG port
# TODO скорее всего не нужен аргумент/переменная service
#ARG service
#ENV SERVICE=$service
ENV PORT=$port
USER node

RUN mkdir -p /home/node
WORKDIR /home/node
COPY --chown=node package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY --chown=node . .
RUN yarn prisma:generate:client --schema=./libs/prisma/schema.prisma
RUN yarn build:api
RUN yarn install --frozen-lockfile --production


 #---------- runner ----------
FROM node:24.15-alpine AS runner
ARG port
ENV PORT=$port
USER node
WORKDIR /home

COPY --chown=node --from=builder /home/node/node_modules ./node_modules
COPY --chown=node --from=builder /home/node/dist/apps/api ./dist
# TODO только призму клиент уносить в libs(либо унести в node_modules)
# TODO отдельный stage для миграций
COPY --chown=node --from=builder /home/node/libs ./libs
COPY --chown=node --from=builder /home/node/prisma ./prisma
COPY --chown=node --from=builder /home/node/package.json ./

EXPOSE ${PORT}
#CMD npm run prisma:migrate:deploy && node /node/dist/main.js
CMD ["node", "dist/main.js"]



