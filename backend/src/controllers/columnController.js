const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();


const createColumn = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { title } = req.body;
    const userId = req.user.userId;


    const board = await prisma.board.findFirst({
      where: {
        id: parseInt(boardId),
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } }
        ]
      }
    });

    if (!board) {
      return res.status(404).json({ message: 'Board not found or not authorized' });
    }


    const lastColumn = await prisma.column.findFirst({
      where: { boardId: parseInt(boardId) },
      orderBy: { position: 'desc' }
    });

    const position = lastColumn ? lastColumn.position + 1 : 0;

    const column = await prisma.column.create({
      data: {
        title,
        position,
        boardId: parseInt(boardId)
      }
    });

    res.status(201).json(column);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const updateColumn = async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    const userId = req.user.userId;


    const column = await prisma.column.findUnique({
      where: { id: parseInt(id) },
      include: { board: true }
    });

    if (!column) {
      return res.status(404).json({ message: 'Column not found' });
    }

    const hasAccess = await prisma.board.findFirst({
      where: {
        id: column.boardId,
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } }
        ]
      }
    });

    if (!hasAccess) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updatedColumn = await prisma.column.update({
      where: { id: parseInt(id) },
      data: { title }
    });

    res.json(updatedColumn);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const deleteColumn = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;


    const column = await prisma.column.findUnique({
      where: { id: parseInt(id) },
      include: { board: true }
    });

    if (!column) {
      return res.status(404).json({ message: 'Column not found' });
    }

    const hasAccess = await prisma.board.findFirst({
      where: {
        id: column.boardId,
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } }
        ]
      }
    });

    if (!hasAccess) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await prisma.column.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Column deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const reorderColumns = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { columns } = req.body; // Array of { id, position }
    const userId = req.user.userId;


    const board = await prisma.board.findFirst({
      where: {
        id: parseInt(boardId),
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } }
        ]
      }
    });

    if (!board) {
      return res.status(404).json({ message: 'Board not found or not authorized' });
    }


    await Promise.all(
      columns.map(column =>
        prisma.column.update({
          where: { id: column.id },
          data: { position: column.position }
        })
      )
    );

    res.json({ message: 'Columns reordered successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createColumn,
  updateColumn,
  deleteColumn,
  reorderColumns
};
