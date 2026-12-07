export function getHealth(req, res) {
  res.json({
    success: true,
    status: 'up',
    uptime: Number(process.uptime().toFixed(2)),
  });
}
