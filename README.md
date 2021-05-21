<p align="center">
	<img src="https://static.rubellite.ml/librebirdbanner.png" width="320" alt="Librebird">
</p>

<p align="center">A modern and advanced open-source solution for managing and administrating an on-premise email server.</p>
		<p align="center">
			<a href="https://coveralls.io/gitlab/rubellite/librebird/server?branch=master"><img src="https://coveralls.io/repos/gitlab/rubellite/librebird/server/badge.svg?branch=master" alt="Coverage Status"/></a>
			<a href="https://discord.gg/nHf2hEZ8FV"><img src="https://img.shields.io/discord/749687505514921996" alt="Discord"/></a>
			<a href="https://twitter.com/TeamRubellite"><img src="https://img.shields.io/twitter/follow/TeamRubellite.svg?style=social&label=Follow"></a>
		</p>
</p>

# Introduction

Librebird is an open-source application built for efficiently and reliably managing and administrating email communication servers and systems.

Under the hood, it uses [NestJS](https://nestjs.com) and [TypeScript](https://www.typescriptlang.org) at its core, along with other popular third-party libraries like [Bull](https://github.com/OptimalBits/bull) and [Redis](https://github.com/redis/redis) for queueing, [Prisma](https://github.com/prisma/prisma) with [PostgreSQL](https://github.com/postgres/postgres) for persistently storing data and information, and [Eris](https://github.com/abalabahaha/eris) for communicating with [Discord](https://discord.com).

# Philosophy

After having personally experienced it ourselves, we believe that finding a reliable email hosting solution alone was quite difficult. Other email server management software like [Mailcow](https://github.com/mailcow/mailcow-dockerized) and [PostfixAdmin](https://github.com/postfixadmin/postfixadmin) have been on the rise but there hasn't been a holistic solution that aims on fixing the following issues:
- **Productivity;**
We weren't able to accomplish much with the software. It was focused too much on one feature or problem.
- **Scalability;**
Scaling vertically or horizontally (where applicable) was going to be problematic.
- **Accessibility;**
Integrating the product with my own systems or applications was difficult and troublesome.
- **Maintainability;**
Migrating to a new host, or even general maintenance was a hassle and a task by itself.
- **Security;**
The application was vulnerable to security threats, such as SQL injection, or followed bad security practices.

Librebird aims to resolve all of the aforementioned issues by developing a scalable and secure architecture out of the box that allows for effortless installation, maintenance, migration, and usage.

# Licensing

This project is maintained by [Team Rubellite](https://gitlab.com/rubellite). This project is licensed under the terms of the [GNU Affero General Public License 3.0](https://www.gnu.org/licenses/agpl-3.0.html). You are bound to this licence when using this project. You may be subject to legal repercussions for failing to follow the terms of the licence.
