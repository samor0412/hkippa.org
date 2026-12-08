This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Documentation

- [HKIPPA Notion Page](https://app.notion.com/p/HKIPPA-aa635fd3a2484b7fa9eec4c0dd8b4915?source=copy_link)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Fly IO

### Deploy the App
```bash
fly deploy 
```

### Stop a machine
```bash
fly machine list # get the machine id
fly machine stop <machine_id>
```

### Machine RAM
The program needs at least 512GB RAM to operate. When hosting the web app, please run the command to raise machine
RAM to 512GB.
```bash
fly scale memory 512
fly scale memory 256 #  when stopping the application, turn it into 256GB to avoid extra cost when starting again
```
