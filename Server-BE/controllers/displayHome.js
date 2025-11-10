export default function displayHome(req, res) {
  res.status(200).json({ message: 'Welcome to the API', status: 'running' });
}
