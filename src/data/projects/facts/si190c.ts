import { defineProject } from '../projectSchema';

export default defineProject({
  id: 'si190c',
  number: '01',
  slug: 'si190c',
  sortOrder: 10,
  featured: false,
  isPublic: true,
  title: {
    en: 'A Six-Axis Arm and a Linkage Gripper',
    zh: '六自由度机械臂与连杆夹爪',
  },
  type: {
    en: 'Course Project / Robotics',
    zh: '课程项目 / 机器人学',
  },
  course: {
    en: 'SI190C Robotics Integrated Practice',
    zh: 'SI190C 机器人综合实践',
  },
  year: '2025 Summer',
  description: {
    en: 'Our team assembled a six-axis arm, designed a linkage gripper, calibrated a DH model and planned motions with ROS 2 and Gazebo.',
    zh: '小组从组装六轴机械臂和设计夹爪开始，完成 DH 建模与标定，并在 ROS 2 和 Gazebo 中规划运动轨迹。',
  },
  summary: {
    en: 'It took four gripper designs to grasp light objects. We calibrated the arm and used A* to plan a path around obstacles in Gazebo.',
    zh: '夹爪做了四版，最后选了能抓取轻物的连杆机构。装好机械臂后，我们标定了关节和相机，在 Gazebo 里用 A* 规划避障路径。',
  },
  categories: ['coursework'],
  displayTags: [
    { en: 'Robotics', zh: '机器人学' },
    { en: 'ROS2 / Gazebo', zh: 'ROS2 / Gazebo' },
    { en: 'Motion Planning', zh: '运动规划' },
  ],
  allTags: ['SI190C', 'Robotics', 'DH Kinematics', 'Hand-Eye Calibration', 'ROS2', 'Gazebo', 'A* Motion Planning'],
  tags: ['SI190C', 'Robotics', 'DH Kinematics', 'Hand-Eye Calibration', 'ROS2', 'Gazebo', 'A* Motion Planning'],
  image: '/projects/si190c/si190c-urdf.png',
  cover: {
    src: '/projects/si190c/si190c-urdf.png',
    alt: {
      en: 'SI190C 6-DOF robot URDF model in the simulation environment.',
      zh: '仿真环境中的 SI190C 六自由度机械臂 URDF 模型。',
    },
  },
  spatialAccent: '#65d8cb',
  links: {
    details: {
      en: '/projects/si190c/',
      zh: '/zh/projects/si190c/',
    },
    report: '/projects/si190c/si190c-final-presentation.pdf',
  },
});
