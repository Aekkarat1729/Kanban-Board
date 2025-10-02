
const { PrismaClient } = require('@prisma/client');
const { io } = require('../server');

const prisma = new PrismaClient();


const createTask = async (req, res) => {
  try {
    const { columnId } = req.params;
    const { title, description, assigneeIds = [], tagIds = [] } = req.body;
    const userId = req.user.userId;


    const column = await prisma.column.findUnique({
      where: { id: parseInt(columnId) },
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


    const lastTask = await prisma.task.findFirst({
      where: { columnId: parseInt(columnId) },
      orderBy: { position: 'desc' }
    });

    const position = lastTask ? lastTask.position + 1 : 0;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        position,
        columnId: parseInt(columnId),
        creatorId: userId,
        assignees: {
          create: assigneeIds.map(id => ({ userId: id }))
        },
        tags: {
          create: tagIds.map(id => ({ tagId: id }))
        }
      },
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
      }
    });


    if (assigneeIds.length > 0) {
      const creator = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true, email: true }
      });


      const boardId = column.boardId;
      await Promise.all(
        assigneeIds.map(async id => {
          const isMember = await prisma.boardMember.findUnique({
            where: {
              boardId_userId: {
                boardId,
                userId: id
              }
            }
          });
          if (!isMember) {
            await prisma.boardMember.create({
              data: {
                boardId,
                userId: id,
                role: 'member'
              }
            });
          }
        })
      );

      await Promise.all(
        assigneeIds
          .filter(id => id !== userId) 
          .map(async id => {
            const notification = await prisma.notification.create({
              data: {
                userId: id,
                title: 'New Task Assignment',
                message: `${creator.name || creator.email} assigned you to "${title}"`,
                type: 'info'
              }
            });

            io.to(`user_${id}`).emit('notification', notification);
          })
      );
    }

    res.status(201).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, assigneeIds, tagIds } = req.body;
    const userId = req.user.userId;


    const task = await prisma.task.findUnique({
      where: { id: parseInt(id) },
      include: {
        column: {
          include: { board: true }
        }
      }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const hasAccess = await prisma.board.findFirst({
      where: {
        id: task.column.boardId,
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } }
        ]
      }
    });

    if (!hasAccess) {
      return res.status(403).json({ message: 'Not authorized' });
    }


    const updateData = { title, description };


    if (assigneeIds !== undefined) {

      const oldAssignees = task.assignees?.map(a => a.userId) || [];
      

      await prisma.taskAssignee.deleteMany({
        where: { taskId: parseInt(id) }
      });
      

      if (assigneeIds.length > 0) {
        updateData.assignees = {
          create: assigneeIds.map(userId => ({ userId }))
        };
        

        const newAssignees = assigneeIds.filter(id => !oldAssignees.includes(id) && id !== userId);
        if (newAssignees.length > 0) {
          const updater = await prisma.user.findUnique({
            where: { id: userId },
            select: { name: true, email: true }
          });


          const boardId = task.column.boardId;
          await Promise.all(
            newAssignees.map(async id => {
              const isMember = await prisma.boardMember.findUnique({
                where: {
                  boardId_userId: {
                    boardId,
                    userId: id
                  }
                }
              });
              if (!isMember) {
                await prisma.boardMember.create({
                  data: {
                    boardId,
                    userId: id,
                    role: 'member'
                  }
                });
              }
            })
          );

          await Promise.all(
            newAssignees.map(async id => {
              const notification = await prisma.notification.create({
                data: {
                  userId: id,
                  title: 'Task Assignment Update',
                  message: `${updater.name || updater.email} added you to "${title || task.title}"`,
                  type: 'info'
                }
              });
              io.to(`user_${id}`).emit('notification', notification);
            })
          );
        }
        

        const removedAssignees = oldAssignees.filter(id => !assigneeIds.includes(id) && id !== userId);
        if (removedAssignees.length > 0) {
          const updater = await prisma.user.findUnique({
            where: { id: userId },
            select: { name: true, email: true }
          });
          
          await Promise.all(
            removedAssignees.map(async id => {
              const notification = await prisma.notification.create({
                data: {
                  userId: id,
                  title: 'Task Assignment Removed',
                  message: `You were removed from task "${task.title}"`,
                  type: 'warning'
                }
              });
              io.to(`user_${id}`).emit('notification', notification);
            })
          );
        }
      }
    }


    if (tagIds !== undefined) {

      await prisma.taskTag.deleteMany({
        where: { taskId: parseInt(id) }
      });
      

      if (tagIds.length > 0) {
        updateData.tags = {
          create: tagIds.map(tagId => ({ tagId }))
        };
      }
    }

    const updatedTask = await prisma.task.update({
      where: { id: parseInt(id) },
      data: updateData,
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
      }
    });

    res.json(updatedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;


    const task = await prisma.task.findUnique({
      where: { id: parseInt(id) },
      include: {
        column: {
          include: { board: true }
        },
        assignees: {
          include: {
            user: {
              select: { id: true }
            }
          }
        }
      }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const hasAccess = await prisma.board.findFirst({
      where: {
        id: task.column.boardId,
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } }
        ]
      }
    });

    if (!hasAccess) {
      return res.status(403).json({ message: 'Not authorized' });
    }


    if (task.assignees && task.assignees.length > 0) {
      const deleter = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true, email: true }
      });
      
      await Promise.all(
        task.assignees
          .filter(a => a.user.id !== userId)
          .map(async assignee => {
            const notification = await prisma.notification.create({
              data: {
                userId: assignee.user.id,
                title: 'Task Deleted',
                message: `${deleter.name || deleter.email} deleted task "${task.title}"`,
                type: 'warning'
              }
            });
            io.to(`user_${assignee.user.id}`).emit('notification', notification);
          })
      );
    }

    await prisma.task.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const moveTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { columnId, position } = req.body;
    const userId = req.user.userId;


    const task = await prisma.task.findUnique({
      where: { id: parseInt(id) },
      include: {
        column: {
          include: { board: true }
        },
        assignees: {
          include: {
            user: {
              select: { id: true }
            }
          }
        }
      }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const hasAccess = await prisma.board.findFirst({
      where: {
        id: task.column.boardId,
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } }
        ]
      }
    });

    if (!hasAccess) {
      return res.status(403).json({ message: 'Not authorized' });
    }


    const oldColumnId = task.columnId;
    const newColumnId = parseInt(columnId);
    

    const updatedTask = await prisma.task.update({
      where: { id: parseInt(id) },
      data: {
        columnId: newColumnId,
        position
      }
    });


    if (oldColumnId !== newColumnId && task.assignees && task.assignees.length > 0) {
      const [mover, oldColumn, newColumn] = await Promise.all([
        prisma.user.findUnique({
          where: { id: userId },
          select: { name: true, email: true }
        }),
        prisma.column.findUnique({
          where: { id: oldColumnId },
          select: { title: true }
        }),
        prisma.column.findUnique({
          where: { id: newColumnId },
          select: { title: true }
        })
      ]);
      
      await Promise.all(
        task.assignees
          .filter(a => a.user.id !== userId)
          .map(async assignee => {
            const notification = await prisma.notification.create({
              data: {
                userId: assignee.user.id,
                title: 'Task Moved',
                message: `${mover.name || mover.email} moved "${task.title}" from "${oldColumn.title}" to "${newColumn.title}"`,
                type: 'info'
              }
            });
            io.to(`user_${assignee.user.id}`).emit('notification', notification);
          })
      );
    }

    res.json(updatedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const reorderTasks = async (req, res) => {
  try {
    const { columnId } = req.params;
    const { tasks } = req.body; 
    const userId = req.user.userId;


    const column = await prisma.column.findUnique({
      where: { id: parseInt(columnId) },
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


    await Promise.all(
      tasks.map(task =>
        prisma.task.update({
          where: { id: task.id },
          data: { position: task.position }
        })
      )
    );

    res.json({ message: 'Tasks reordered successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createTask,
  updateTask,
  deleteTask,
  moveTask,
  reorderTasks
};
