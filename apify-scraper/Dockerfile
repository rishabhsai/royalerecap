FROM apify/actor-node-playwright-chrome:20

# Copy package.json first for better Docker cache
COPY package*.json ./

RUN npm install --omit=dev

# Copy the rest of the project
COPY . ./

CMD ["npm", "start"]
