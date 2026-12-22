import app from "./src/app";

const PORT = process.env.PORT as string || 3000;
app.listen(PORT, () => {
    console.log(`Backend Better-Auth Express running on port: http://localhost:${PORT}`);
    console.log(`Environment running on: ${process.env.NODE_ENV || "Development"}`);
});