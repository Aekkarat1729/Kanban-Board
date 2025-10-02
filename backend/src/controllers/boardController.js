const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();


const getBoards = async (req, res) => {
  try {
    const userId = req.user.userId;

    const boards = await prisma.board.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } }
        ]
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        },
        _count: {
          select: { columns: true }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    res.json(boards);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const getBoardById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const board = await prisma.board.findFirst({
      where: {
        id: parseInt(id),
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } }
        ]
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        },
        columns: {
          include: {
            tasks: {
              include: {
                creator: {
                  select: { id: true, name: true, email: true }
                },
                assignees: {
                  include: {
                    user: {
                      select: { id: true, name: true, email: true }
                    }
                  }
                },
                tags: {
                  include: {
                    tag: true
                  }
                }
              },
              orderBy: { position: 'asc' }
            }
          },
          orderBy: { position: 'asc' }
        }
      }
    });

    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }

    res.json(board);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const createBoard = async (req, res) => {
  try {
    const { title, description } = req.body;
    const userId = req.user.userId;

    const board = await prisma.board.create({
      data: {
        title,
        description,
        ownerId: userId,
        columns: {
          create: [
            { title: 'To Do', position: 0 },
            { title: 'In Progress', position: 1 },
            { title: 'Done', position: 2 }
          ]
        }
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        },
        columns: true
      }
    });

    res.status(201).json(board);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const updateBoard = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;
    const userId = req.user.userId;


    const existingBoard = await prisma.board.findFirst({
      where: {
        id: parseInt(id),
        ownerId: userId
      }
    });

    if (!existingBoard) {
      return res.status(404).json({ message: 'Board not found or not authorized' });
    }

    const board = await prisma.board.update({
      where: { id: parseInt(id) },
      data: { title, description },
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    res.json(board);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const deleteBoard = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;


    const existingBoard = await prisma.board.findFirst({
      where: {
        id: parseInt(id),
        ownerId: userId
      }
    });

    if (!existingBoard) {
      return res.status(404).json({ message: 'Board not found or not authorized' });
    }

    await prisma.board.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Board deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const inviteMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, userId, role = 'member' } = req.body;
    const userIdRequester = req.user.userId;


    const board = await prisma.board.findFirst({
      where: {
        id: parseInt(id),
        ownerId: userIdRequester
      }
    });

    if (!board) {
      return res.status(404).json({ message: 'Board not found or not authorized' });
    }

    let userToInvite;


    if (email) {
      userToInvite = await prisma.user.findUnique({
        where: { email }
      });
    } else if (userId) {
      userToInvite = await prisma.user.findUnique({
        where: { id: parseInt(userId) }
      });
    } else {
      return res.status(400).json({ message: 'Either email or userId must be provided' });
    }

    if (!userToInvite) {
      return res.status(404).json({ message: 'User not found' });
    }


    const existingMember = await prisma.boardMember.findUnique({
      where: {
        boardId_userId: {
          boardId: parseInt(id),
          userId: userToInvite.id
        }
      }
    });

    if (existingMember) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    const member = await prisma.boardMember.create({
      data: {
        boardId: parseInt(id),
        userId: userToInvite.id,
        role
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });


    const notification = await prisma.notification.create({
      data: {
        userId: userToInvite.id,
        title: 'Board Invitation',
        message: `You have been invited to join board "${board.title}"`,
        type: 'info'
      }
    });


    const { io } = require('../server');
    io.to(`user_${userToInvite.id}`).emit('notification', notification);

    res.status(201).json(member);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const removeMember = async (req, res) => {
  try {
    const { id, memberId } = req.params;
    const userId = req.user.userId;


    const board = await prisma.board.findFirst({
      where: {
        id: parseInt(id),
        ownerId: userId
      }
    });

    if (!board) {
      return res.status(404).json({ message: 'Board not found or not authorized' });
    }

    await prisma.boardMember.delete({
      where: {
        boardId_userId: {
          boardId: parseInt(id),
          userId: parseInt(memberId)
        }
      }
    });

    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getBoards,
  getBoardById,
  createBoard,
  updateBoard,
  deleteBoard,
  inviteMember,
  removeMember
};
