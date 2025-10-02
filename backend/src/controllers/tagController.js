const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();


const getTags = async (req, res) => {
  try {
    const { boardId } = req.params;
    
    let tags;
    if (boardId) {

      tags = await prisma.tag.findMany({
        orderBy: { name: 'asc' }
      });
    } else {

      tags = await prisma.tag.findMany({
        orderBy: { name: 'asc' }
      });
    }

    res.json(tags);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const createTag = async (req, res) => {
  try {
    const { name, color = '#6B7280', boardId } = req.body;

    const tag = await prisma.tag.create({
      data: { name, color }
    });

    res.status(201).json(tag);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'Tag name already exists' });
    }
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const updateTag = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, color } = req.body;

    const tag = await prisma.tag.update({
      where: { id: parseInt(id) },
      data: { name, color }
    });

    res.json(tag);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'Tag name already exists' });
    }
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


const deleteTag = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.tag.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Tag deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getTags,
  createTag,
  updateTag,
  deleteTag
};
