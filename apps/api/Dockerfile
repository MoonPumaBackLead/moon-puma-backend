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
RUN yarn prisma:generate:client --schema=./libs/prisma/schema.prisma
RUN yarn build:api
RUN yarn install --frozen-lockfile --production


 #---------- runner ----------
FROM node:24.15-alpine AS runner
ARG port
ENV PORT=$port
USER node
WORKDIR /app

COPY --chown=node --from=builder /home/app/node_modules ./node_modules
COPY --chown=node --from=builder /home/app/dist/apps/api ./dist
# TODO только призму клиент уносить в libs(либо унести в node_modules)
# TODO отдельный stage для миграций
COPY --chown=node --from=builder /home/app/libs ./libs
COPY --chown=node --from=builder /home/app/prisma ./prisma
COPY --chown=node --from=builder /home/app/package.json ./

EXPOSE ${PORT}
#CMD npm run prisma:migrate:deploy && node /app/dist/main.js
CMD node /app/dist/main.js



