import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateCourseDto } from "./dto/create-course.dto";
import { UpdateCourseDto } from "./dto/update-course.dto";
import { Course } from "./interfaces/course.interface";

@Injectable()
export class CoursesService {
  private courses: Course[] = [];
  private nextId = 1;

  findAll(grade?: string): Course[] {
    if (grade) {
      return this.courses.filter((course) => course.grade === grade);
    }

    return this.courses;
  }

  findOne(id: number): Course {
    const course = this.courses.find((item) => item.id === id);

    if (!course) {
      throw new NotFoundException(`Course with id ${id} not found`);
    }

    return course;
  }

  create(createCourseDto: CreateCourseDto): Course {
    const course: Course = {
      id: this.nextId++,
      name: createCourseDto.name,
      grade: createCourseDto.grade,
      students: createCourseDto.students ?? [],
    };

    this.courses.push(course);
    return course;
  }

  update(id: number, updateCourseDto: UpdateCourseDto): Course {
    const course = this.findOne(id);

    Object.assign(course, updateCourseDto);
    return course;
  }

  remove(id: number): Course {
    const courseIndex = this.courses.findIndex((item) => item.id === id);

    if (courseIndex === -1) {
      throw new NotFoundException(`Course with id ${id} not found`);
    }

    const [removedCourse] = this.courses.splice(courseIndex, 1);
    return removedCourse;
  }
}
