export const protectedDemo = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "You are authenticated",
      data: {
        user: req.user,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};
